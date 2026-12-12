// Relics and potions: 12 relics with real combat effects, 3 potion kinds, 2 belt slots.

export const RELICS = [
  { id: 'brass-canting', icon: '🖋', name: 'Brass Canting', text: 'Start each fight with 6 Wax.' },
  { id: 'candle-heart', icon: '🕯', name: 'Candle Heart', text: 'Start each fight with 3 Heat.' },
  { id: 'indigo-seed', icon: '🌱', name: 'Indigo Seed', text: 'All foes start with 3 Dye.' },
  { id: 'star-compass', icon: '✦', name: 'Star Compass', text: 'Draw 1 extra card on turn 1.' },
  { id: 'sogan-belt', icon: '🧵', name: 'Sogan Belt', text: '+12 Max HP, heal 12 now.' },
  { id: 'pattern-loom', icon: '🧶', name: 'Pattern Loom', text: 'Pattern bonuses heal you 3.' },
  { id: 'hot-wax-pot', icon: '🍯', name: 'Hot Wax Pot', text: 'Your Wax splashes back twice as hard.' },
  { id: 'golden-thread', icon: '🧵', name: 'Golden Thread', text: '+40% gold from fights.' },
  { id: 'ember-ring', icon: '💍', name: 'Ember Ring', text: 'Gain 1 Heat each turn.' },
  { id: 'deep-vat', icon: '🫙', name: 'Deep Vat', text: 'Your Dye ticks for +1 damage.' },
  { id: 'wide-cloth', icon: '🏳', name: 'Wide Cloth', text: 'Card rewards offer 4 choices.' },
  { id: 'market-charm', icon: '🪙', name: 'Market Charm', text: 'Shop prices are 25% lower.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'ember-tonic', icon: '🧪', name: 'Ember Tonic', text: 'Heal 14 HP.', price: 45 },
  { id: 'indigo-flask', icon: '⚗', name: 'Indigo Flask', text: 'Apply 6 Dye to ALL foes.', price: 50 },
  { id: 'candle-oil', icon: '🫗', name: 'Candle Oil', text: 'Gain 2 Energy and 3 Heat.', price: 40 },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
