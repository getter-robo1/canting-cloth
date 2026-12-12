// Enemy roster: 9 foes of the night workshop plus The Bleaching Queen who ends the run.
// Every foe telegraphs its next move as an intent the player can plan around.

const e = (id, name, art, tier, hp, moves, blurb) => ({ id, name, art, tier, hp, moves, blurb });

// Move kinds: attack, multi (amt x hits), guard, dye (dyes the player), buff (Strength), weak.
export const ENEMIES = [
  e('loom-moth', 'Moth of the Loom', 'moth', 'normal', [26, 32],
    [{ kind: 'attack', amt: 6 }, { kind: 'multi', amt: 3, hits: 2 }, { kind: 'buff', amt: 1 }],
    'Eats unfinished cloth, thread by thread.'),
  e('indigo-wraith', 'Indigo Wraith', 'wraith', 'normal', [30, 36],
    [{ kind: 'dye', amt: 2 }, { kind: 'attack', amt: 8 }, { kind: 'dye', amt: 3 }],
    'A dye-vat ghost that stains whatever it touches.'),
  e('crackle-sprite', 'Crackle Sprite', 'sprite', 'normal', [22, 27],
    [{ kind: 'multi', amt: 2, hits: 3 }, { kind: 'attack', amt: 7 }, { kind: 'guard', amt: 6 }],
    'Born from the fine cracks in dried wax.'),
  e('soga-serpent', 'Soga Serpent', 'serpent', 'normal', [38, 45],
    [{ kind: 'attack', amt: 10 }, { kind: 'guard', amt: 8 }, { kind: 'attack', amt: 12 }],
    'Brown as soga bark, patient as a river.'),
  e('wax-thief', 'Wax Thief', 'thief', 'normal', [28, 34],
    [{ kind: 'attack', amt: 7 }, { kind: 'weak', amt: 1 }, { kind: 'multi', amt: 4, hits: 2 }],
    'Steals warm wax straight off the canting.'),
  e('dye-keeper', 'Keeper of Vats', 'keeper', 'normal', [42, 50],
    [{ kind: 'guard', amt: 10 }, { kind: 'attack', amt: 11 }, { kind: 'buff', amt: 2 }],
    'Guards the oldest indigo vat in the workshop.'),
  e('crackle-golem', 'Crackle Golem', 'golem', 'elite', [72, 82],
    [{ kind: 'attack', amt: 14 }, { kind: 'guard', amt: 14 }, { kind: 'multi', amt: 5, hits: 3 }],
    'A kiln of cracked wax given legs and a grudge.'),
  e('mega-tempest', 'Mega Tempest', 'tempest', 'elite', [64, 74],
    [{ kind: 'dye', amt: 4 }, { kind: 'attack', amt: 13 }, { kind: 'multi', amt: 4, hits: 3 }],
    'A living storm cloud in Mega Mendung blue.'),
  e('parang-duelist', 'Parang Duelist', 'duelist', 'elite', [58, 68],
    [{ kind: 'multi', amt: 4, hits: 3 }, { kind: 'buff', amt: 2 }, { kind: 'attack', amt: 16 }],
    'Fights along the diagonal, always the diagonal.'),
  e('bleaching-queen', 'The Bleaching Queen', 'queen', 'boss', [150, 150],
    [{ kind: 'attack', amt: 16 }, { kind: 'dye', amt: 5 }, { kind: 'multi', amt: 6, hits: 3 },
     { kind: 'guard', amt: 18 }, { kind: 'buff', amt: 3 }],
    'She unmakes every colour. Finish the cloth, or be bleached.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((foe) => [foe.id, foe]));
export const NORMAL_FOES = ENEMIES.filter((f) => f.tier === 'normal').map((f) => f.id);
export const ELITE_FOES = ENEMIES.filter((f) => f.tier === 'elite').map((f) => f.id);
export const BOSS_ID = 'bleaching-queen';

// Short intent label with icon and number, readable at a glance.
export function describeIntent(move, strength = 0) {
  switch (move.kind) {
    case 'attack': return { icon: '⚔', text: `Attack ${move.amt + strength}` };
    case 'multi': return { icon: '⚔', text: `Attack ${move.amt + strength}×${move.hits}` };
    case 'guard': return { icon: '🛡', text: `Guard +${move.amt}` };
    case 'dye': return { icon: '☠', text: `Dye you ${move.amt}` };
    case 'buff': return { icon: '⬆', text: `Strength +${move.amt}` };
    case 'weak': return { icon: '⬇', text: `Weak ${move.amt}` };
    default: return { icon: '?', text: move.kind };
  }
}
