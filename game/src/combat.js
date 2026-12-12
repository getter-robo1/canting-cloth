// Combat engine: turns, Wax, Dye, Heat, Pattern bonuses and enemy intents.
// Pure state transitions on the game object; rendering and sound live elsewhere.

import { CARD_BY_ID, scaledFx, cardNeedsTarget } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';

export function hasRelic(game, relicId) {
  return game.relics.includes(relicId);
}

export function pushCombatLog(game, text) {
  game.combat.log.unshift(text);
  game.combat.log = game.combat.log.slice(0, 7);
}

export function pushFloatingText(game, target, text, kind = 'dmg') {
  game.combat.floaters.push({ id: game.nextFloaterId++, target, text, kind });
}

function queueSound(game, name) {
  game.pendingSounds.push(name);
}

export function shuffleWithRng(game, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(game.rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function startCombat(game, foeIds, roomType) {
  const enemies = foeIds.map((foeId, index) => {
    const def = ENEMY_BY_ID[foeId];
    const hp = def.hp[0] + Math.floor(game.rng() * (def.hp[1] - def.hp[0] + 1));
    return {
      index, def, name: def.name, hp, maxHp: hp, guard: 0,
      strength: 0, dye: hasRelic(game, 'indigo-seed') ? 3 : 0, weak: 0, vuln: 0,
      moveIdx: Math.floor(game.rng() * def.moves.length),
      intent: null, flash: false,
    };
  });
  enemies.forEach((foe) => { foe.intent = foe.def.moves[foe.moveIdx % foe.def.moves.length]; });
  game.combat = {
    roomType, enemies,
    drawPile: shuffleWithRng(game, game.deck.map((card) => ({ ...card }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1,
    wax: hasRelic(game, 'brass-canting') ? 6 : 0,
    heat: hasRelic(game, 'candle-heart') ? 3 : 0,
    strength: 0, weak: 0, vuln: 0, dyeOnPlayer: 0,
    powers: [], motifCount: { kawung: 0, parang: 0, mendung: 0, truntum: 0 },
    selectedHandIndex: null, log: [], floaters: [], over: null, patternFlash: null,
  };
  drawCardsIntoHand(game, 5 + (hasRelic(game, 'star-compass') ? 1 : 0));
  pushCombatLog(game, roomType === 'boss' ? 'The Bleaching Queen rises from the vat!' : 'The workshop stirs. Read their intents!');
  game.screen = 'combat';
}

export function drawCardsIntoHand(game, count) {
  const combat = game.combat;
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = shuffleWithRng(game, combat.discardPile);
      combat.discardPile = [];
      pushCombatLog(game, 'Discard shuffled back into the deck.');
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
}

function modifiedAttackDamage(base, attackerStrength, attackerWeak, targetVuln) {
  let dmg = base + attackerStrength;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function applyDamageToEnemy(game, foe, rawDamage, sourceLabel = '') {
  if (foe.hp <= 0) return;
  const blocked = Math.min(foe.guard, rawDamage);
  foe.guard -= blocked;
  const dealt = rawDamage - blocked;
  foe.hp = Math.max(0, foe.hp - dealt);
  foe.flash = true;
  pushFloatingText(game, `enemy-${foe.index}`, blocked > 0 && dealt === 0 ? `🛡 ${blocked}` : `-${dealt}`, dealt >= 15 ? 'big' : 'dmg');
  if (foe.hp <= 0) {
    pushCombatLog(game, `${foe.name} unravels into loose thread.`);
    queueSound(game, 'bigHit');
  } else if (sourceLabel) {
    pushCombatLog(game, `${sourceLabel} hits ${foe.name} for ${dealt}.`);
  }
  checkCombatEnd(game);
}

export function applyDamageToPlayer(game, rawDamage, attacker = null) {
  const combat = game.combat;
  const absorbed = Math.min(combat.wax, rawDamage);
  combat.wax -= absorbed;
  const dealt = rawDamage - absorbed;
  game.hp = Math.max(0, game.hp - dealt);
  if (absorbed > 0) {
    pushFloatingText(game, 'player', `Wax -${absorbed}`, 'wax');
    // Hot wax splashes back on whoever struck it.
    const splashRate = hasRelic(game, 'hot-wax-pot') ? 0.5 : 0.25;
    const splash = Math.floor(absorbed * splashRate);
    if (attacker && splash > 0 && attacker.hp > 0) {
      pushCombatLog(game, `Hot wax splashes ${attacker.name} for ${splash}.`);
      applyDamageToEnemy(game, attacker, splash);
    }
  }
  if (dealt > 0) {
    pushFloatingText(game, 'player', `-${dealt}`, 'hurt');
    queueSound(game, 'hurt');
    game.screenShake = true;
  }
  checkCombatEnd(game);
}

export function checkCombatEnd(game) {
  if (!game.combat || game.combat.over) return;
  if (game.hp <= 0) {
    game.combat.over = 'lost';
    queueSound(game, 'lose');
  } else if (game.combat.enemies.every((foe) => foe.hp <= 0)) {
    game.combat.over = 'won';
    queueSound(game, 'win');
  }
}

export function resolvePatternBonus(game, motif) {
  const combat = game.combat;
  combat.patternFlash = motif;
  queueSound(game, 'pattern');
  if (motif === 'kawung') {
    combat.wax += 12;
    pushFloatingText(game, 'player', 'KAWUNG +12 Wax', 'pattern');
    pushCombatLog(game, 'Kawung pattern complete: +12 Wax.');
  } else if (motif === 'parang') {
    pushFloatingText(game, 'arena', 'PARANG PATTERN!', 'pattern');
    pushCombatLog(game, 'Parang pattern complete: 10 to ALL foes.');
    combat.enemies.forEach((foe) => applyDamageToEnemy(game, foe, 10));
  } else if (motif === 'mendung') {
    pushFloatingText(game, 'arena', 'MENDUNG PATTERN!', 'pattern');
    pushCombatLog(game, 'Mega Mendung pattern complete: 4 Dye to ALL.');
    combat.enemies.forEach((foe) => { if (foe.hp > 0) foe.dye += 4; });
  } else {
    combat.energy = Math.min(6, combat.energy + 1);
    drawCardsIntoHand(game, 2);
    pushFloatingText(game, 'player', 'TRUNTUM: Draw 2', 'pattern');
    pushCombatLog(game, 'Truntum pattern complete: draw 2, +1 Energy.');
  }
  if (hasRelic(game, 'pattern-loom')) game.hp = Math.min(game.maxHp, game.hp + 3);
  const surge = combat.powers.filter((p) => p.kind === 'patternSurge').reduce((sum, p) => sum + p.amt, 0);
  if (surge > 0) combat.enemies.forEach((foe) => applyDamageToEnemy(game, foe, surge));
}

export function canAffordCard(game, cardInstance) {
  const card = CARD_BY_ID[cardInstance.id];
  const fx = scaledFx(card, cardInstance.up);
  return game.combat.energy >= card.cost && game.combat.heat >= (fx.heatCost || 0);
}

// Plays a hand card. Returns 'needs-target' when the caller must pick a foe first.
export function playCardFromHand(game, handIndex, targetIndex = null) {
  const combat = game.combat;
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return 'invalid';
  const card = CARD_BY_ID[instance.id];
  if (!canAffordCard(game, instance)) { pushCombatLog(game, 'Not enough Energy or Heat.'); return 'unaffordable'; }
  const alive = combat.enemies.filter((foe) => foe.hp > 0);
  if (cardNeedsTarget(card) && targetIndex === null) {
    if (alive.length === 1) targetIndex = alive[0].index;
    else { combat.selectedHandIndex = handIndex; return 'needs-target'; }
  }
  const fx = scaledFx(card, instance.up);
  combat.energy -= card.cost;
  if (fx.heatCost) combat.heat -= fx.heatCost;
  combat.hand.splice(handIndex, 1);
  combat.selectedHandIndex = null;
  queueSound(game, 'card');
  const target = targetIndex !== null ? combat.enemies[targetIndex] : null;

  if (fx.dmg) {
    const targets = fx.aoe ? alive : [target].filter(Boolean);
    const hits = fx.hits || 1;
    for (let hit = 0; hit < hits; hit++) {
      targets.forEach((foe) => {
        if (foe.hp <= 0) return;
        const dmg = modifiedAttackDamage(fx.dmg, combat.strength, combat.weak, foe.vuln);
        applyDamageToEnemy(game, foe, dmg, hit === 0 ? card.name : '');
        const dyeOnAttack = combat.powers.filter((p) => p.kind === 'dyeOnAttack').reduce((s, p) => s + p.amt, 0);
        if (dyeOnAttack > 0 && foe.hp > 0) foe.dye += dyeOnAttack;
      });
    }
    queueSound(game, fx.dmg * hits >= 15 ? 'bigHit' : 'hit');
  }
  if (fx.wax) { combat.wax += fx.wax; pushFloatingText(game, 'player', `+${fx.wax} Wax`, 'wax'); queueSound(game, 'wax'); }
  if (fx.dye && target && target.hp > 0) { target.dye += fx.dye; pushFloatingText(game, `enemy-${target.index}`, `☠ Dye ${target.dye}`, 'dye'); queueSound(game, 'dye'); }
  if (fx.dyeAll) { alive.forEach((foe) => { foe.dye += fx.dyeAll; }); pushFloatingText(game, 'arena', `☠ Dye +${fx.dyeAll} ALL`, 'dye'); queueSound(game, 'dye'); }
  if (fx.weak && target) target.weak += fx.weak;
  if (fx.vuln && target) target.vuln += fx.vuln;
  if (fx.strength) combat.strength += fx.strength;
  if (fx.heal) game.hp = Math.min(game.maxHp, game.hp + fx.heal);
  if (fx.energy) combat.energy = Math.min(6, combat.energy + fx.energy);
  if (fx.heat) combat.heat = Math.min(9, combat.heat + fx.heat);
  if (fx.draw) drawCardsIntoHand(game, fx.draw);
  if (fx.power) {
    combat.powers.push({ kind: fx.power, amt: fx.powerAmt, name: card.name });
    pushCombatLog(game, `${card.name} is woven into the cloth.`);
  }
  if (card.type !== 'power') {
    if (fx.exhaust) combat.exhaustPile.push(instance);
    else combat.discardPile.push(instance);
  }

  // Pattern tracking: third card of a motif this turn completes the pattern.
  combat.motifCount[card.motif] += 1;
  if (combat.motifCount[card.motif] >= 3) {
    combat.motifCount[card.motif] = 0;
    resolvePatternBonus(game, card.motif);
  }
  checkCombatEnd(game);
  return 'played';
}

function tickDyeOnEnemies(game) {
  const bonus = hasRelic(game, 'deep-vat') ? 1 : 0;
  game.combat.enemies.forEach((foe) => {
    if (foe.hp > 0 && foe.dye > 0) {
      pushCombatLog(game, `Indigo dye eats ${foe.name} for ${foe.dye + bonus}.`);
      applyDamageToEnemy(game, foe, foe.dye + bonus);
      foe.dye = Math.max(0, foe.dye - 1);
    }
  });
}

function resolveEnemyIntent(game, foe) {
  const move = foe.intent;
  const combat = game.combat;
  if (move.kind === 'attack' || move.kind === 'multi') {
    const hits = move.hits || 1;
    for (let i = 0; i < hits; i++) {
      if (game.hp <= 0) break;
      const dmg = modifiedAttackDamage(move.amt, foe.strength, foe.weak, combat.vuln);
      applyDamageToPlayer(game, dmg, foe);
    }
    pushCombatLog(game, `${foe.name} attacks${hits > 1 ? ` ${hits} times` : ''}.`);
  } else if (move.kind === 'guard') {
    foe.guard += move.amt;
    pushFloatingText(game, `enemy-${foe.index}`, `🛡 +${move.amt}`, 'wax');
    pushCombatLog(game, `${foe.name} hardens its guard (+${move.amt}).`);
  } else if (move.kind === 'dye') {
    combat.dyeOnPlayer += move.amt;
    pushFloatingText(game, 'player', `☠ Dye ${combat.dyeOnPlayer}`, 'dye');
    queueSound(game, 'dye');
    pushCombatLog(game, `${foe.name} dyes you (${combat.dyeOnPlayer} Dye).`);
  } else if (move.kind === 'buff') {
    foe.strength += move.amt;
    pushFloatingText(game, `enemy-${foe.index}`, `⬆ Str ${foe.strength}`, 'pattern');
    pushCombatLog(game, `${foe.name} gathers Strength (+${move.amt}).`);
  } else if (move.kind === 'weak') {
    combat.weak += move.amt;
    pushCombatLog(game, `${foe.name} tangles your hands: Weak ${move.amt}.`);
  }
  foe.moveIdx += 1;
  foe.intent = foe.def.moves[foe.moveIdx % foe.def.moves.length];
}

export function endPlayerTurn(game) {
  const combat = game.combat;
  if (combat.over) return;
  combat.selectedHandIndex = null;
  // Unplayed cards are discarded, except Retain cards.
  combat.hand = combat.hand.filter((instance) => {
    if (CARD_BY_ID[instance.id].fx.retain) return true;
    combat.discardPile.push(instance);
    return false;
  });
  combat.enemies.forEach((foe) => { foe.guard = 0; });
  for (const foe of combat.enemies) {
    if (foe.hp > 0 && game.hp > 0) resolveEnemyIntent(game, foe);
  }
  if (game.hp <= 0) { checkCombatEnd(game); return; }
  startNextPlayerTurn(game);
}

function startNextPlayerTurn(game) {
  const combat = game.combat;
  combat.turn += 1;
  tickDyeOnEnemies(game);
  if (combat.dyeOnPlayer > 0) {
    pushCombatLog(game, `Dye burns you for ${combat.dyeOnPlayer}.`);
    game.hp = Math.max(0, game.hp - combat.dyeOnPlayer);
    pushFloatingText(game, 'player', `☠ -${combat.dyeOnPlayer}`, 'dye');
    combat.dyeOnPlayer = Math.max(0, combat.dyeOnPlayer - 1);
  }
  if (combat.wax > 0) combat.wax = Math.max(0, combat.wax - 2); // wax melts
  combat.energy = combat.maxEnergy;
  combat.motifCount = { kawung: 0, parang: 0, mendung: 0, truntum: 0 };
  combat.powers.forEach((power) => {
    if (power.kind === 'waxPerTurn') combat.wax += power.amt;
  });
  if (hasRelic(game, 'ember-ring')) combat.heat = Math.min(9, combat.heat + 1);
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;
  combat.enemies.forEach((foe) => {
    if (foe.weak > 0) foe.weak -= 1;
    if (foe.vuln > 0) foe.vuln -= 1;
  });
  drawCardsIntoHand(game, 5);
  checkCombatEnd(game);
}

export function usePotion(game, slotIndex) {
  const potionId = game.potions[slotIndex];
  if (!potionId || !game.combat || game.combat.over) return false;
  game.potions[slotIndex] = null;
  if (potionId === 'ember-tonic') {
    game.hp = Math.min(game.maxHp, game.hp + 14);
    pushFloatingText(game, 'player', '+14 HP', 'heal');
  } else if (potionId === 'indigo-flask') {
    game.combat.enemies.forEach((foe) => { if (foe.hp > 0) foe.dye += 6; });
    pushFloatingText(game, 'arena', '☠ Dye +6 ALL', 'dye');
    queueSound(game, 'dye');
  } else if (potionId === 'candle-oil') {
    game.combat.energy = Math.min(6, game.combat.energy + 2);
    game.combat.heat = Math.min(9, game.combat.heat + 3);
    pushFloatingText(game, 'player', '+2 Energy +3 Heat', 'pattern');
  }
  pushCombatLog(game, 'Potion used.');
  return true;
}
