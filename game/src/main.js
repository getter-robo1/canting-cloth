// Game state and flow: run setup, room entry, rewards, shop, rest, events, input, screenshot modes.
// One artisan, 15 rooms, 36 cards, 12 relics — finish the cloth before the Queen bleaches it.

import { CARDS, CARD_BY_ID, STARTER_DECK } from './cards.js';
import { NORMAL_FOES, ELITE_FOES, BOSS_ID } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { generateWorkshopMap, countClearedRooms } from './map.js';
import { startCombat, playCardFromHand, endPlayerTurn, usePotion, hasRelic, pushCombatLog, pushFloatingText } from './combat.js';
import { renderGameHtml } from './render.js';
import { playSoundEffect } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shotMode = params.get('shot');

// Deterministic seeded RNG so ?seed=N always deals the same run.
function makeSeededRng(startSeed) {
  let state = startSeed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextCardUid = 1;
const makeCardInstance = (id, up = false) => ({ uid: nextCardUid++, id, up });

function createNewRun(runSeed) {
  const game = {
    seed: runSeed, rng: makeSeededRng(runSeed),
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [], potions: [null, null],
    map: null, currentRoomId: null, screen: 'map',
    combat: null, reward: null, shop: null, event: null,
    overlay: null, pickMode: null, message: '', score: 0,
    showTitle: !shotMode, screenShake: false,
    pendingSounds: [], nextFloaterId: 1, isShot: Boolean(shotMode),
  };
  game.map = generateWorkshopMap(game.rng);
  return game;
}

let game = createNewRun(seed);

function pickRandom(list) {
  return list[Math.floor(game.rng() * list.length)];
}

function rollRewardCardIds(count) {
  const ids = [];
  while (ids.length < count) {
    const roll = game.rng();
    const rarity = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = CARDS.filter((card) => card.rarity === rarity && !STARTER_DECK.includes(card.id));
    const chosen = pickRandom(pool).id;
    if (!ids.includes(chosen)) ids.push(chosen);
  }
  return ids;
}

function grantRandomRelic() {
  const unowned = RELICS.filter((relic) => !game.relics.includes(relic.id));
  if (unowned.length === 0) return null;
  const relic = pickRandom(unowned);
  game.relics.push(relic.id);
  if (relic.id === 'sogan-belt') { game.maxHp += 12; game.hp = Math.min(game.maxHp, game.hp + 12); }
  return relic.id;
}

function grantRandomPotion() {
  const slot = game.potions.indexOf(null);
  if (slot === -1) return null;
  const potion = pickRandom(POTIONS);
  game.potions[slot] = potion.id;
  return potion.id;
}

function chooseBattleFoes(node) {
  const layer = node.layer;
  if (node.type === 'boss') return [BOSS_ID, 'crackle-sprite'];
  if (node.type === 'elite') return layer >= 4 ? [pickRandom(ELITE_FOES), pickRandom(NORMAL_FOES)] : [pickRandom(ELITE_FOES)];
  const count = layer === 0 ? 1 : layer <= 2 ? 2 : game.rng() < 0.6 ? 2 : 3;
  return Array.from({ length: count }, () => pickRandom(NORMAL_FOES));
}

const EVENTS = [
  {
    title: '✦ The Old Dye Master',
    text: 'A hunched figure stirs a vat older than the workshop itself. "Your cloth is brave, child. Let me deepen it — for a price."',
    choices: [
      { label: 'Pay 40 gold: upgrade a random card', desc: 'The vat accepts your coin and your cloth.', apply() {
        if (game.gold < 40) return 'Not enough gold. The master shrugs.';
        game.gold -= 40;
        const plain = game.deck.filter((inst) => !inst.up);
        if (plain.length) pickRandom(plain).up = true;
        return 'A motif deepens. One card upgraded.';
      } },
      { label: 'Drink from the vat', desc: 'Gain a relic, but take 8 damage.', apply() {
        game.hp = Math.max(1, game.hp - 8);
        const relic = grantRandomRelic();
        return relic ? 'Indigo floods your veins. Relic gained!' : 'Nothing but a blue tongue.';
      } },
      { label: 'Bow and walk on', desc: 'Heal 6 HP in the quiet.', apply() {
        game.hp = Math.min(game.maxHp, game.hp + 6);
        return 'A moment of peace. +6 HP.';
      } },
    ],
  },
  {
    title: '✦ A Torn Cloth',
    text: 'Someone else\'s masterpiece lies ripped across a loom, its pattern almost complete. The candle beside it still burns.',
    choices: [
      { label: 'Finish their pattern', desc: 'Gain 2 Heat-hearted cards: add Little Stars and Star Stitch.', apply() {
        game.deck.push(makeCardInstance('little-stars'), makeCardInstance('star-stitch'));
        return 'The stars align. 2 cards added.';
      } },
      { label: 'Unpick it for thread', desc: 'Gain 70 gold.', apply() {
        game.gold += 70;
        return 'Fine thread sells well. +70 gold.';
      } },
      { label: 'Leave it be', desc: 'Some patterns are not yours.', apply() { return 'You walk on, hands clean.'; } },
    ],
  },
  {
    title: '✦ The Candle Shrine',
    text: 'A hundred candle stubs melt into one warm pool of wax. A small sign reads: "Offer warmth, receive warmth."',
    choices: [
      { label: 'Offer 10 HP', desc: 'Gain a relic from the wax.', apply() {
        game.hp = Math.max(1, game.hp - 10);
        return grantRandomRelic() ? 'The wax gives up a treasure.' : 'The wax only sighs.';
      } },
      { label: 'Warm your hands', desc: 'Heal 14 HP.', apply() {
        game.hp = Math.min(game.maxHp, game.hp + 14);
        return 'Warmth spreads. +14 HP.';
      } },
    ],
  },
  {
    title: '✦ Moths in the Rafters',
    text: 'A cloud of loom-moths circles a forgotten bundle. They seem to be guarding something shiny — or eating it.',
    choices: [
      { label: 'Scatter them with candle smoke', desc: 'Gain a potion and 35 gold.', apply() {
        game.gold += 35;
        grantRandomPotion();
        return 'The bundle held supplies. +35 gold, potion gained.';
      } },
      { label: 'Feed them a card', desc: 'Remove a random card, gain 90 gold.', apply() {
        if (game.deck.length > 5) game.deck.splice(Math.floor(game.rng() * game.deck.length), 1);
        game.gold += 90;
        return 'They feast. +90 gold, deck trimmed.';
      } },
    ],
  },
];

function openShop() {
  const discount = hasRelic(game, 'market-charm') ? 0.75 : 1;
  const priceFor = (base) => Math.round(base * discount);
  const unownedRelics = RELICS.filter((relic) => !game.relics.includes(relic.id));
  game.shop = {
    cards: rollRewardCardIds(3).map((id) => ({
      id, sold: false,
      price: priceFor(CARD_BY_ID[id].rarity === 'rare' ? 150 : CARD_BY_ID[id].rarity === 'uncommon' ? 95 : 55),
    })),
    relic: unownedRelics.length ? pickRandom(unownedRelics).id : null,
    relicPrice: priceFor(160), relicSold: false,
    potions: [0, 1].map(() => { const p = pickRandom(POTIONS); return { id: p.id, price: priceFor(p.price), sold: false }; }),
    removePrice: priceFor(75), removed: false,
  };
  game.screen = 'shop';
}

function enterRoom(node) {
  game.currentRoomId = node.id;
  node.done = true;
  game.message = '';
  playSoundEffect('click');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(game, chooseBattleFoes(node), node.type);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    game.screen = 'rest';
  } else if (node.type === 'event') {
    game.event = pickRandom(EVENTS);
    game.screen = 'event';
  } else if (node.type === 'treasure') {
    const relic = grantRandomRelic();
    const gold = 60 + Math.floor(game.rng() * 50);
    game.gold += gold;
    game.message = relic ? `🧰 Treasure! +${gold} gold and a relic: ${relic.replaceAll('-', ' ')}.` : `🧰 Treasure! +${gold} gold.`;
    game.screen = 'map';
    playSoundEffect('gold');
  }
}

function finishCombatIfOver() {
  const combat = game.combat;
  if (!combat || !combat.over) return;
  if (combat.over === 'lost') {
    game.score = computeScore(false);
    game.screen = 'defeat';
    return;
  }
  if (combat.roomType === 'boss') {
    game.score = computeScore(true);
    game.screen = 'victory';
    return;
  }
  const baseGold = combat.roomType === 'elite' ? 70 : 38;
  const gold = Math.round((baseGold + Math.floor(game.rng() * 25)) * (hasRelic(game, 'golden-thread') ? 1.4 : 1));
  game.gold += gold;
  game.reward = {
    gold,
    cards: rollRewardCardIds(hasRelic(game, 'wide-cloth') ? 4 : 3),
    relic: combat.roomType === 'elite' ? grantRandomRelic() : null,
    potion: game.rng() < 0.45 ? grantRandomPotion() : null,
  };
  game.screen = 'reward';
}

function computeScore(won) {
  return countClearedRooms(game.map) * 100 + game.deck.length * 10 + game.relics.length * 75
    + game.gold + (won ? 1000 + game.hp * 5 : 0);
}

function returnToMap(message = '') {
  game.screen = 'map';
  game.message = message;
  game.combat = null;
}

// --- Screenshot modes: rich mid-run states built through the real game functions ---
function buildScreenshotState(mode) {
  game.hp = 54; game.maxHp = 80; game.gold = 187;
  game.deck = [
    'canting-strike', 'canting-strike', 'parang-slash', 'twin-blades', 'diagonal-cut',
    'wax-veil', 'wax-veil', 'kawung-guard', 'petal-shield', 'molten-rim',
    'indigo-touch', 'cloud-dye', 'rain-of-indigo', 'deep-soak',
    'truntum-spark', 'star-stitch', 'little-stars',
  ].map((id, i) => makeCardInstance(id, i === 2 || i === 7));
  game.relics = ['brass-canting', 'indigo-seed', 'ember-ring', 'pattern-loom'];
  game.potions = ['ember-tonic', 'indigo-flask'];
  game.map.forEach((node) => { if (node.layer <= 3) node.done = true; });
  const current = game.map.find((node) => node.layer === 3);
  game.currentRoomId = current.id;

  if (mode === 'map') {
    game.screen = 'map';
    game.message = 'Eight rooms woven. The Queen waits in room 15 ♛';
    return;
  }
  if (mode === 'reward') {
    game.reward = { gold: 84, cards: ['storm-of-knives', 'kawung-bloom', 'constellation'], relic: 'deep-vat', potion: 'candle-oil' };
    game.relics.push('deep-vat');
    game.screen = 'reward';
    return;
  }
  if (mode === 'boss') {
    game.map.forEach((node) => { if (node.layer <= 7) node.done = true; });
    game.currentRoomId = game.map[game.map.length - 1].id;
    game.hp = 41;
    startCombat(game, [BOSS_ID, 'crackle-sprite'], 'boss');
    const combat = game.combat;
    combat.turn = 6; combat.wax = 14; combat.heat = 6; combat.energy = 2;
    combat.powers = [
      { kind: 'dyeOnAttack', amt: 2, name: 'Permanent Colour' },
      { kind: 'waxPerTurn', amt: 3, name: 'Hardened Wax' },
    ];
    combat.enemies[0].hp = 96; combat.enemies[0].dye = 8; combat.enemies[0].guard = 18;
    combat.enemies[0].intent = { kind: 'multi', amt: 6, hits: 3 };
    combat.enemies[1].hp = 14; combat.enemies[1].dye = 4;
    combat.enemies[1].intent = { kind: 'attack', amt: 7 };
    combat.hand = ['heat-of-stars', 'grand-parang', 'kawung-bloom', 'dye-storm', 'truntum-spark']
      .map((id) => makeCardInstance(id, id === 'grand-parang'));
    combat.motifCount = { kawung: 1, parang: 2, mendung: 0, truntum: 1 };
    combat.patternFlash = 'parang';
    pushCombatLog(game, 'Parang pattern complete: 10 to ALL foes.');
    pushCombatLog(game, 'Indigo dye eats The Bleaching Queen for 8.');
    pushCombatLog(game, 'Hot wax splashes Crackle Sprite for 4.');
    pushFloatingText(game, 'enemy-0', '-18', 'big');
    pushFloatingText(game, 'player', '+12 Wax', 'wax');
    return;
  }
  // Default: the cover combat shot.
  startCombat(game, ['indigo-wraith', 'soga-serpent', 'loom-moth'], 'battle');
  const combat = game.combat;
  combat.turn = 4; combat.wax = 9; combat.heat = 4; combat.energy = 3;
  combat.enemies[0].hp = 21; combat.enemies[0].dye = 5;
  combat.enemies[0].intent = { kind: 'dye', amt: 3 };
  combat.enemies[1].hp = 33; combat.enemies[1].guard = 8; combat.enemies[1].dye = 3;
  combat.enemies[1].intent = { kind: 'attack', amt: 12 };
  combat.enemies[2].hp = 18; combat.enemies[2].strength = 1;
  combat.enemies[2].intent = { kind: 'multi', amt: 3, hits: 2 };
  combat.hand = ['parang-slash', 'kawung-guard', 'rain-of-indigo', 'truntum-spark', 'twin-blades']
    .map((id) => makeCardInstance(id, id === 'parang-slash'));
  combat.drawPile = game.deck.slice(0, 8).map((inst) => ({ ...inst }));
  combat.discardPile = game.deck.slice(8, 11).map((inst) => ({ ...inst }));
  combat.motifCount = { kawung: 1, parang: 2, mendung: 1, truntum: 0 };
  pushCombatLog(game, 'Twin Blades hits Soga Serpent for 5.');
  pushCombatLog(game, 'Indigo dye eats Indigo Wraith for 5.');
  pushCombatLog(game, 'Kawung pattern is one card away…');
  pushFloatingText(game, 'enemy-0', '-9', 'dmg');
  pushFloatingText(game, 'player', '+6 Wax', 'wax');
}

if (shotMode) buildScreenshotState(shotMode);

// --- Rendering and input ---
const stage = document.getElementById('stage');
let floaterTimer = null;

function renderGame() {
  stage.innerHTML = renderGameHtml(game);
  game.screenShake = false;
  game.pendingSounds.forEach((name) => playSoundEffect(name));
  game.pendingSounds = [];
  if (game.combat) game.combat.enemies.forEach((foe) => { foe.flash = false; });
  if (!game.isShot && game.combat && game.combat.floaters.length > 0) {
    clearTimeout(floaterTimer);
    floaterTimer = setTimeout(() => {
      if (game.combat) { game.combat.floaters = []; game.combat.patternFlash = null; renderGame(); }
    }, 1500);
  }
}

function afterAction() {
  finishCombatIfOver();
  renderGame();
}

stage.addEventListener('click', (event) => {
  const target = event.target.closest('[data-act]');
  if (!target) return;
  const act = target.dataset.act;
  const index = Number(target.dataset.i);
  if (act === 'begin') { game.showTitle = false; playSoundEffect('pattern'); }
  else if (act === 'restart') { game = createNewRun(seed + Math.floor(Math.random() * 9000) + 1); game.showTitle = false; }
  else if (act === 'deck') { game.overlay = 'deck'; playSoundEffect('click'); }
  else if (act === 'close-overlay') { game.overlay = null; }
  else if (act === 'room') { enterRoom(game.map.find((node) => node.id === index)); }
  else if (act === 'card') { playCardFromHand(game, index); }
  else if (act === 'target') {
    const selected = game.combat.selectedHandIndex;
    if (selected !== null) playCardFromHand(game, selected, index);
  }
  else if (act === 'end-turn') { endPlayerTurn(game); }
  else if (act === 'potion') { usePotion(game, index); }
  else if (act === 'reward-card') {
    game.deck.push(makeCardInstance(game.reward.cards[index]));
    playSoundEffect('gold');
    returnToMap(`Wove ${CARD_BY_ID[game.reward.cards[index]].name} into the deck (${game.deck.length} cards).`);
  }
  else if (act === 'skip-reward') { returnToMap('Deck kept lean. Choose the next room.'); }
  else if (act === 'leave') { returnToMap('The merchant waves a dyed handkerchief.'); }
  else if (act === 'shop-card') {
    const offer = game.shop.cards[index];
    if (!offer.sold && game.gold >= offer.price) {
      game.gold -= offer.price; offer.sold = true;
      game.deck.push(makeCardInstance(offer.id));
      playSoundEffect('gold');
    }
  }
  else if (act === 'shop-relic') {
    if (!game.shop.relicSold && game.gold >= game.shop.relicPrice) {
      game.gold -= game.shop.relicPrice; game.shop.relicSold = true;
      game.relics.push(game.shop.relic);
      if (game.shop.relic === 'sogan-belt') { game.maxHp += 12; game.hp += 12; }
      playSoundEffect('gold');
    }
  }
  else if (act === 'shop-potion') {
    const offer = game.shop.potions[index];
    const slot = game.potions.indexOf(null);
    if (!offer.sold && slot !== -1 && game.gold >= offer.price) {
      game.gold -= offer.price; offer.sold = true;
      game.potions[slot] = offer.id;
      playSoundEffect('gold');
    }
  }
  else if (act === 'shop-remove') {
    if (!game.shop.removed && game.gold >= game.shop.removePrice) game.pickMode = 'remove';
  }
  else if (act === 'rest-heal') {
    game.hp = Math.min(game.maxHp, game.hp + Math.round(game.maxHp * 0.3));
    playSoundEffect('wax');
    returnToMap('Rested by the candle. HP restored.');
  }
  else if (act === 'rest-upgrade') { game.pickMode = 'upgrade'; }
  else if (act === 'pick-card') {
    if (game.pickMode === 'upgrade') {
      game.deck[index].up = true;
      game.pickMode = null;
      playSoundEffect('pattern');
      returnToMap(`Refined ${CARD_BY_ID[game.deck[index].id].name}+.`);
    } else if (game.pickMode === 'remove') {
      const removed = game.deck.splice(index, 1)[0];
      game.gold -= game.shop.removePrice;
      game.shop.removed = true;
      game.pickMode = null;
      playSoundEffect('click');
      game.message = `Unpicked ${CARD_BY_ID[removed.id].name}.`;
    }
  }
  else if (act === 'event-choice') {
    const result = game.event.choices[index].apply();
    playSoundEffect('pattern');
    returnToMap(result);
  }
  afterAction();
});

document.addEventListener('keydown', (event) => {
  if (game.showTitle && (event.key === 'Enter' || event.key === ' ')) { game.showTitle = false; renderGame(); return; }
  if (event.key === 'Escape') {
    if (game.combat) game.combat.selectedHandIndex = null;
    game.overlay = null;
    renderGame();
    return;
  }
  if (game.screen !== 'combat' || !game.combat || game.combat.over) return;
  if (event.key >= '1' && event.key <= '5') {
    const index = Number(event.key) - 1;
    if (game.combat.hand[index]) { playCardFromHand(game, index); afterAction(); }
  } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    endPlayerTurn(game);
    afterAction();
  } else if (event.key === 'm' || event.key === 'M') {
    game.overlay = game.overlay === 'deck' ? null : 'deck';
    renderGame();
  }
});

// Scale the fixed 1280x800 stage to fit smaller windows without reflowing the HUD.
function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800, 1);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();
renderGame();
