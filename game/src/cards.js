// Card catalogue: 36 unique cards across 4 batik motifs (Kawung, Parang, Mega Mendung, Truntum).
// Each card is pure data; combat.js interprets the fx block, render.js draws it.

export const MOTIFS = {
  kawung:  { name: 'Kawung',       color: '#b06a2c', deep: '#5e3410', role: 'Wax & guard' },
  parang:  { name: 'Parang',       color: '#c73e2e', deep: '#6e1a10', role: 'Blades & tempo' },
  mendung: { name: 'Mega Mendung', color: '#2e6fb0', deep: '#123a63', role: 'Dye & soaking' },
  truntum: { name: 'Truntum',      color: '#d9a51f', deep: '#6e5205', role: 'Heat & stars' },
};

// fx keys: dmg, hits, aoe, wax, dye, dyeAll, draw, energy, heat, heatCost,
// strength, weak, vuln, heal, exhaust, retain, power (a lasting effect id).
const c = (id, name, motif, type, rarity, cost, fx) => ({ id, name, motif, type, rarity, cost, fx });

export const CARDS = [
  // --- Kawung: wax that blocks, melts slowly, and splashes back ---
  c('wax-veil', 'Wax Veil', 'kawung', 'skill', 'common', 1, { wax: 6 }),
  c('kawung-guard', 'Kawung Guard', 'kawung', 'skill', 'common', 1, { wax: 9 }),
  c('petal-shield', 'Petal Shield', 'kawung', 'skill', 'common', 1, { wax: 5, draw: 1 }),
  c('molten-rim', 'Molten Rim', 'kawung', 'skill', 'uncommon', 2, { wax: 13, heat: 1 }),
  c('four-petals', 'Four Petals', 'kawung', 'skill', 'uncommon', 1, { wax: 6, energy: 1 }),
  c('hardened-wax', 'Hardened Wax', 'kawung', 'power', 'uncommon', 2, { power: 'waxPerTurn', powerAmt: 3 }),
  c('kawung-bloom', 'Kawung Bloom', 'kawung', 'skill', 'rare', 2, { wax: 14, draw: 2 }),
  c('eternal-canting', 'Eternal Canting', 'kawung', 'power', 'rare', 3, { power: 'waxPerTurn', powerAmt: 5, wax: 6 }),
  c('wax-fortress', 'Wax Fortress', 'kawung', 'skill', 'rare', 3, { wax: 24, exhaust: true }),

  // --- Parang: diagonal blades, multi-hits, finishing cuts ---
  c('canting-strike', 'Canting Strike', 'parang', 'attack', 'common', 1, { dmg: 6 }),
  c('parang-slash', 'Parang Slash', 'parang', 'attack', 'common', 1, { dmg: 9 }),
  c('diagonal-cut', 'Diagonal Cut', 'parang', 'attack', 'common', 0, { dmg: 4 }),
  c('twin-blades', 'Twin Blades', 'parang', 'attack', 'uncommon', 1, { dmg: 5, hits: 2 }),
  c('parang-wave', 'Parang Wave', 'parang', 'attack', 'uncommon', 2, { dmg: 8, aoe: true }),
  c('deep-incision', 'Deep Incision', 'parang', 'attack', 'uncommon', 1, { dmg: 7, vuln: 2 }),
  c('storm-of-knives', 'Storm of Knives', 'parang', 'attack', 'rare', 2, { dmg: 4, hits: 3 }),
  c('grand-parang', 'Grand Parang', 'parang', 'attack', 'rare', 3, { dmg: 26 }),
  c('finishing-stroke', 'Finishing Stroke', 'parang', 'attack', 'rare', 2, { dmg: 15, weak: 1, draw: 1 }),

  // --- Mega Mendung: indigo dye that keeps eating cloth and foe alike ---
  c('indigo-touch', 'Indigo Touch', 'mendung', 'skill', 'common', 1, { dye: 3 }),
  c('cloud-dye', 'Cloud Dye', 'mendung', 'attack', 'common', 1, { dmg: 4, dye: 2 }),
  c('cloud-reader', 'Cloud Reader', 'mendung', 'skill', 'common', 1, { draw: 2 }),
  c('rain-of-indigo', 'Rain of Indigo', 'mendung', 'skill', 'uncommon', 1, { dyeAll: 2 }),
  c('deep-soak', 'Deep Soak', 'mendung', 'skill', 'uncommon', 2, { dye: 7 }),
  c('mendung-veil', 'Mendung Veil', 'mendung', 'skill', 'uncommon', 1, { wax: 5, dye: 2 }),
  c('dye-storm', 'Dye Storm', 'mendung', 'attack', 'rare', 2, { dmg: 6, aoe: true, dyeAll: 3 }),
  c('permanent-color', 'Permanent Colour', 'mendung', 'power', 'rare', 2, { power: 'dyeOnAttack', powerAmt: 2 }),
  c('monsoon-soak', 'Monsoon Soak', 'mendung', 'skill', 'rare', 3, { dye: 11, exhaust: true }),

  // --- Truntum: candle heat, card draw, and pattern payoffs ---
  c('truntum-spark', 'Truntum Spark', 'truntum', 'skill', 'common', 0, { heat: 2, retain: true }),
  c('star-stitch', 'Star Stitch', 'truntum', 'attack', 'common', 1, { dmg: 5, heat: 1 }),
  c('little-stars', 'Little Stars', 'truntum', 'skill', 'uncommon', 1, { draw: 2, heat: 1 }),
  c('candlelight', 'Candlelight', 'truntum', 'skill', 'uncommon', 1, { energy: 1, heat: 2, exhaust: true }),
  c('star-pattern', 'Star Pattern', 'truntum', 'attack', 'uncommon', 1, { dmg: 3, hits: 2, heat: 1 }),
  c('guiding-star', 'Guiding Star', 'truntum', 'skill', 'rare', 2, { draw: 3, energy: 1 }),
  c('constellation', 'Constellation', 'truntum', 'power', 'rare', 2, { power: 'patternSurge', powerAmt: 8 }),
  c('heat-of-stars', 'Heat of Stars', 'truntum', 'attack', 'rare', 1, { dmg: 21, heatCost: 3 }),
  c('final-dyeing', 'The Final Dyeing', 'truntum', 'attack', 'rare', 3, { dmg: 12, aoe: true, dyeAll: 4, exhaust: true }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

// The 10-card starter deck: four strikes, four veils, one dye, one spark.
export const STARTER_DECK = [
  'canting-strike', 'canting-strike', 'canting-strike', 'canting-strike',
  'wax-veil', 'wax-veil', 'wax-veil', 'wax-veil',
  'indigo-touch', 'truntum-spark',
];

// Upgraded copies hit harder: flat bonuses per effect kind, shown with a +.
export function scaledFx(card, upgraded) {
  const fx = { ...card.fx };
  if (!upgraded) return fx;
  if (fx.dmg) fx.dmg += fx.hits > 1 ? 2 : 4;
  if (fx.wax) fx.wax += 4;
  if (fx.dye) fx.dye += 2;
  if (fx.dyeAll) fx.dyeAll += 1;
  if (fx.heal) fx.heal += 4;
  if (fx.powerAmt) fx.powerAmt += 2;
  return fx;
}

const POWER_TEXT = {
  waxPerTurn: (n) => `Gain ${n} Wax each turn.`,
  dyeOnAttack: (n) => `Your attacks add ${n} Dye.`,
  patternSurge: (n) => `Pattern bonuses also deal ${n} to ALL foes.`,
};

// Human-readable card text, built from the same numbers combat uses.
export function describeCard(card, upgraded) {
  const fx = scaledFx(card, upgraded);
  const lines = [];
  if (fx.heatCost) lines.push(`Spend ${fx.heatCost} Heat.`);
  if (fx.dmg) lines.push(`Deal ${fx.dmg}${fx.hits > 1 ? ` × ${fx.hits}` : ''}${fx.aoe ? ' to ALL foes' : ''}.`);
  if (fx.wax) lines.push(`Gain ${fx.wax} Wax.`);
  if (fx.dye) lines.push(`Apply ${fx.dye} Dye.`);
  if (fx.dyeAll) lines.push(`Apply ${fx.dyeAll} Dye to ALL.`);
  if (fx.weak) lines.push(`Apply ${fx.weak} Weak.`);
  if (fx.vuln) lines.push(`Apply ${fx.vuln} Vulnerable.`);
  if (fx.strength) lines.push(`Gain ${fx.strength} Strength.`);
  if (fx.draw) lines.push(`Draw ${fx.draw}.`);
  if (fx.energy) lines.push(`Gain ${fx.energy} Energy.`);
  if (fx.heat) lines.push(`Gain ${fx.heat} Heat.`);
  if (fx.heal) lines.push(`Heal ${fx.heal}.`);
  if (fx.power) lines.push(POWER_TEXT[fx.power](fx.powerAmt));
  if (fx.retain) lines.push('Retain.');
  if (fx.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export function cardNeedsTarget(card) {
  const fx = card.fx;
  return Boolean((fx.dmg && !fx.aoe) || fx.dye || fx.weak || fx.vuln);
}
