// Batik patterns: procedural motif artwork (SVG) and the Pattern bonus rules.
// Play 3 cards of one motif in a single turn to complete the pattern and trigger its bonus.

export const PATTERN_BONUSES = {
  kawung:  { label: 'Kawung Pattern',  text: '+12 Wax' },
  parang:  { label: 'Parang Pattern',  text: '10 damage to ALL foes' },
  mendung: { label: 'Mendung Pattern', text: '4 Dye to ALL foes' },
  truntum: { label: 'Truntum Pattern', text: 'Draw 2, +1 Energy' },
};

export const STATUS_GLOSSARY = [
  ['Wax', 'Blocks damage, melts by 2 each turn, splashes 25% back.'],
  ['Dye', 'Ticks for its stack at turn start, then fades by 1.'],
  ['Heat', 'Candle fuel for the strongest Truntum cards.'],
  ['Strength', 'Adds to every attack hit.'],
  ['Weak', 'Attacks deal 25% less.'],
  ['Vulnerable', 'Takes 50% more attack damage.'],
  ['Pattern', '3 cards of one motif in a turn = bonus.'],
];

// One procedural SVG strip per motif, drawn from the real batik geometry.
export function motifArtSvg(motif, w = 150, h = 54) {
  const ink = 'rgba(255,244,214,0.85)';
  const soft = 'rgba(255,244,214,0.35)';
  let shapes = '';
  if (motif === 'kawung') {
    // Four overlapping petals around a seed, tiled.
    for (let x = 18; x < w; x += 36) for (let y = 14; y < h + 10; y += 28) {
      shapes += `<g fill="none" stroke="${ink}" stroke-width="1.6">
        <ellipse cx="${x - 8}" cy="${y}" rx="9" ry="6"/><ellipse cx="${x + 8}" cy="${y}" rx="9" ry="6"/>
        <ellipse cx="${x}" cy="${y - 7}" rx="6" ry="8"/><ellipse cx="${x}" cy="${y + 7}" rx="6" ry="8"/>
        <circle cx="${x}" cy="${y}" r="2.4" fill="${ink}" stroke="none"/></g>`;
    }
  } else if (motif === 'parang') {
    // Diagonal S-blades marching across the cloth.
    for (let x = -30; x < w + 30; x += 30) {
      shapes += `<path d="M${x} ${h + 6} Q ${x + 16} ${h * 0.55} ${x + 8} ${h * 0.3} Q ${x + 2} ${h * 0.08} ${x + 20} -6"
        fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${x + 22}" cy="${h * 0.62}" r="2.6" fill="${soft}"/>`;
    }
  } else if (motif === 'mendung') {
    // Layered rain-cloud scallops, Mega Mendung style.
    for (let row = 0; row < 3; row++) {
      const y = 8 + row * 18, off = row % 2 ? 16 : 0;
      for (let x = -16 + off; x < w + 16; x += 32) {
        shapes += `<path d="M${x} ${y + 14} a16 13 0 0 1 32 0" fill="none" stroke="${row === 1 ? ink : soft}" stroke-width="2.4"/>
          <path d="M${x + 6} ${y + 14} a10 8 0 0 1 20 0" fill="none" stroke="${soft}" stroke-width="1.6"/>`;
      }
    }
  } else {
    // Truntum: a field of small eight-point stars.
    for (let x = 14; x < w; x += 30) for (let y = 13; y < h; y += 26) {
      const ox = (y % 52 === 13) ? 0 : 15;
      shapes += `<path d="M${x + ox} ${y - 8} L${x + ox + 2.4} ${y - 2.4} L${x + ox + 8} ${y} L${x + ox + 2.4} ${y + 2.4}
        L${x + ox} ${y + 8} L${x + ox - 2.4} ${y + 2.4} L${x + ox - 8} ${y} L${x + ox - 2.4} ${y - 2.4} Z" fill="${ink}"/>
        <circle cx="${x + ox + 15}" cy="${y + 9}" r="1.6" fill="${soft}"/>`;
    }
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${shapes}</svg>`;
}

// Decorative full-cloth backdrop strip used behind the arena and map.
export function clothBackdropSvg() {
  return `<svg class="cloth-backdrop" viewBox="0 0 900 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><pattern id="kawungTile" width="72" height="56" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="rgba(217,165,31,0.13)" stroke-width="1.6">
        <ellipse cx="28" cy="28" rx="17" ry="11"/><ellipse cx="44" cy="28" rx="17" ry="11"/>
        <ellipse cx="36" cy="17" rx="11" ry="15"/><ellipse cx="36" cy="39" rx="11" ry="15"/>
      </g><circle cx="36" cy="28" r="3" fill="rgba(217,165,31,0.16)"/>
    </pattern></defs>
    <rect width="900" height="520" fill="url(#kawungTile)"/>
  </svg>`;
}
