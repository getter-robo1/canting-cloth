// Rendering: builds every screen as HTML strings (combat, map, reward, shop, rest, event, end).
// Dense HUD by design: deck, hand, energy, intents, relics and the room map stay visible.

import { CARD_BY_ID, MOTIFS, describeCard } from './cards.js';
import { describeIntent } from './enemies.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { ROOM_META, reachableRoomIds, countClearedRooms } from './map.js';
import { motifArtSvg, clothBackdropSvg, PATTERN_BONUSES, STATUS_GLOSSARY } from './patterns.js';
import { canAffordCard } from './combat.js';

export const GAME_TITLE = 'CANTING & CLOTH';
export const GAME_SUBTITLE = 'Batik Deckbuilder · 36 Cards · 4 Motifs · 12 Relics · 9 Foes · 15 Rooms · 1 Final Dyeing';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function renderCardHtml(instance, options = {}) {
  const card = CARD_BY_ID[instance.id ?? instance];
  const upgraded = Boolean(instance.up);
  const motif = MOTIFS[card.motif];
  const classes = ['card', `rarity-${card.rarity}`, options.selected ? 'selected' : '',
    options.unaffordable ? 'unaffordable' : '', options.small ? 'card-small' : ''].join(' ');
  const attrs = options.action ? `data-act="${options.action}" data-i="${options.index}" role="button" tabindex="0"` : '';
  return `<div class="${classes}" ${attrs} style="--motif:${motif.color};--motif-deep:${motif.deep}"
      title="${esc(card.name)} — ${esc(motif.name)} ${card.type}">
    <div class="card-head"><span class="card-cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}${upgraded ? '+' : ''}</span></div>
    <div class="card-art">${motifArtSvg(card.motif)}</div>
    <div class="card-type">${motif.name} · ${card.type} · ${card.rarity}</div>
    <div class="card-text">${esc(describeCard(card, upgraded))}</div>
    ${options.price !== undefined ? `<div class="card-price">🪙 ${options.price}</div>` : ''}
    ${options.keyHint ? `<div class="card-key">${options.keyHint}</div>` : ''}
  </div>`;
}

function enemyArtSvg(art) {
  const ink = '#f2e7c9';
  // Silhouette clips so the wax-crackle texture stays inside each foe.
  const clips = {
    moth: `<ellipse cx="32" cy="50" rx="29" ry="17" transform="rotate(-24 32 50)"/><ellipse cx="88" cy="50" rx="29" ry="17" transform="rotate(24 88 50)"/><ellipse cx="60" cy="60" rx="12" ry="27"/><circle cx="60" cy="31" r="11"/>`,
    wraith: `<path d="M60 6 Q94 20 92 62 L84 98 L71 83 L60 100 L49 83 L36 98 L28 62 Q26 20 60 6Z"/>`,
    sprite: `<circle cx="60" cy="55" r="35"/>`,
    serpent: `<circle cx="24" cy="90" r="11"/><circle cx="26" cy="70" r="11"/><circle cx="40" cy="59" r="11"/><circle cx="62" cy="58" r="11"/><circle cx="80" cy="48" r="11"/><circle cx="86" cy="31" r="14"/>`,
    thief: `<path d="M60 8 Q92 24 90 58 L94 100 L26 100 L30 58 Q28 24 60 8Z"/>`,
    keeper: `<path d="M26 52 L94 52 L85 102 L35 102Z"/><circle cx="60" cy="27" r="14"/>`,
    golem: `<rect x="32" y="32" width="56" height="56" rx="9"/><rect x="42" y="8" width="36" height="30" rx="7"/><rect x="12" y="40" width="20" height="46" rx="8"/><rect x="88" y="40" width="20" height="46" rx="8"/>`,
    tempest: `<path d="M24 68 a19 16 0 0 1 6-31 a23 19 0 0 1 42-9 a21 17 0 0 1 25 17 a17 14 0 0 1-4 23Z"/>`,
    duelist: `<circle cx="60" cy="24" r="13"/><path d="M44 36 L76 36 L88 102 L70 102 L60 66 L48 102 L32 102Z"/>`,
    queen: `<path d="M60 32 L96 102 L24 102Z"/><circle cx="60" cy="24" r="14"/>`,
  };
  const bodies = {
    moth: `<ellipse cx="32" cy="50" rx="29" ry="17" fill="#8a6fd6" stroke="#4a3577" stroke-width="2.4" transform="rotate(-24 32 50)"/>
      <ellipse cx="88" cy="50" rx="29" ry="17" fill="#8a6fd6" stroke="#4a3577" stroke-width="2.4" transform="rotate(24 88 50)"/>
      <ellipse cx="34" cy="50" rx="19" ry="10" fill="#a78fe0" transform="rotate(-24 34 50)"/>
      <ellipse cx="86" cy="50" rx="19" ry="10" fill="#a78fe0" transform="rotate(24 86 50)"/>
      <g fill="none" stroke="${ink}" stroke-width="1.7" opacity="0.9">
        <ellipse cx="26" cy="46" rx="7" ry="4.6"/><ellipse cx="40" cy="46" rx="7" ry="4.6"/><ellipse cx="33" cy="39" rx="4.6" ry="6"/><ellipse cx="33" cy="53" rx="4.6" ry="6"/>
        <ellipse cx="80" cy="46" rx="7" ry="4.6"/><ellipse cx="94" cy="46" rx="7" ry="4.6"/><ellipse cx="87" cy="39" rx="4.6" ry="6"/><ellipse cx="87" cy="53" rx="4.6" ry="6"/></g>
      <circle cx="33" cy="46" r="2.6" fill="#ffd94d"/><circle cx="87" cy="46" r="2.6" fill="#ffd94d"/>
      <circle cx="18" cy="62" r="3" fill="#ffd94d" opacity="0.85"/><circle cx="102" cy="62" r="3" fill="#ffd94d" opacity="0.85"/>
      <ellipse cx="60" cy="62" rx="11" ry="26" fill="#4a3577"/>
      <path d="M50 52 Q60 57 70 52 M50 64 Q60 69 70 64 M51 76 Q60 81 69 76" stroke="#a78fe0" stroke-width="2.2" fill="none"/>
      <circle cx="60" cy="31" r="11" fill="#4a3577"/>
      <circle cx="55.5" cy="29" r="3.4" fill="#ffd94d"/><circle cx="64.5" cy="29" r="3.4" fill="#ffd94d"/>
      <circle cx="55.5" cy="29" r="1.4" fill="#241640"/><circle cx="64.5" cy="29" r="1.4" fill="#241640"/>
      <path d="M54 22 Q42 4 31 7 M66 22 Q78 4 89 7" stroke="#4a3577" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="7" r="3.2" fill="#ffd94d"/><circle cx="90" cy="7" r="3.2" fill="#ffd94d"/>
      <path d="M60 38 Q66 44 60 47" stroke="${ink}" stroke-width="2" fill="none"/>`,
    wraith: `<path d="M60 6 Q94 20 92 62 L84 98 L71 83 L60 100 L49 83 L36 98 L28 62 Q26 20 60 6Z" fill="#2e6fb0" stroke="#123a63" stroke-width="2.6"/>
      <path d="M60 14 Q84 26 83 58 L78 86 L68 74 L60 88 L52 74 L42 86 L37 58 Q36 26 60 14Z" fill="#3f86c4" opacity="0.75"/>
      <g fill="none" stroke="#bfe0f7" stroke-width="2.2" opacity="0.85">
        <path d="M34 58 a13 10 0 0 1 26 0"/><path d="M60 58 a13 10 0 0 1 26 0"/>
        <path d="M40 74 a11 9 0 0 1 22 0"/><path d="M62 74 a11 9 0 0 1 22 0"/>
        <path d="M47 88 a9 7 0 0 1 18 0"/></g>
      <path d="M60 2 q5 8 0 12 q-5-4 0-12Z" fill="#7fb6e8"/>
      <circle cx="48" cy="40" r="6" fill="#dff1ff"/><circle cx="72" cy="40" r="6" fill="#dff1ff"/>
      <circle cx="48" cy="41" r="2.6" fill="#123a63"/><circle cx="72" cy="41" r="2.6" fill="#123a63"/>
      <path d="M41 31 Q48 27 55 31 M65 31 Q72 27 79 31" stroke="#dff1ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M50 54 Q55 49 60 54 Q65 59 70 54" stroke="#dff1ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M30 66 Q16 74 14 88 M90 66 Q104 74 106 88" stroke="#2e6fb0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="24" r="2.2" fill="#dff1ff" opacity="0.8"/><circle cx="80" cy="30" r="1.8" fill="#dff1ff" opacity="0.8"/>`,
    sprite: `<path d="M44 26 Q40 12 50 8 Q54 18 50 26 M72 24 Q76 10 84 12 Q82 22 78 28" fill="#e8dcc0" stroke="#b09a68" stroke-width="1.8"/>
      <circle cx="60" cy="55" r="35" fill="#d9c9a3" stroke="#8f774f" stroke-width="2.6"/>
      <circle cx="60" cy="55" r="27" fill="#e6d8b4"/>
      <path d="M34 34 L52 48 L42 64 L60 82 M86 32 L69 50 L81 68 M60 21 L57 40 L66 52 M30 58 L46 60" stroke="#6e5205" stroke-width="2.8" fill="none" stroke-linejoin="round"/>
      <path d="M40 44 L50 44 L46 54 M74 40 L66 50 L76 58 M52 78 L60 70 L68 80" stroke="#a07d2c" stroke-width="1.7" fill="none"/>
      <path d="M40 42 L56 48 M80 42 L64 48" stroke="#6e1a10" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="49" cy="54" r="4.6" fill="#6e1a10"/><circle cx="71" cy="54" r="4.6" fill="#6e1a10"/>
      <circle cx="49" cy="54" r="1.8" fill="#ff7a3c"/><circle cx="71" cy="54" r="1.8" fill="#ff7a3c"/>
      <path d="M46 72 L52 66 L58 72 L64 66 L70 72 L75 67" stroke="#6e1a10" stroke-width="3" fill="none" stroke-linejoin="round"/>
      <path d="M26 62 Q14 68 12 78 M94 62 Q106 68 108 78" stroke="#b09a68" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M18 22 l2.4 5 5 2.4 -5 2.4 -2.4 5 -2.4-5 -5-2.4 5-2.4Z M100 16 l1.8 3.8 3.8 1.8 -3.8 1.8 -1.8 3.8 -1.8-3.8 -3.8-1.8 3.8-1.8Z" fill="#d9a51f"/>`,
    serpent: `<path d="M20 94 Q16 56 50 56 Q88 56 84 32" stroke="#6e4214" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M20 94 Q16 56 50 56 Q88 56 84 32" stroke="#8a5a24" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M20 94 Q16 56 50 56 Q88 56 84 32" stroke="#c98d3e" stroke-width="15" fill="none" stroke-linecap="round" stroke-dasharray="3.5 10.5" opacity="0.8"/>
      <g fill="none" stroke="#f2e7c9" stroke-width="2" opacity="0.75">
        <path d="M28 82 q7 5 13 1 M30 66 q7 5 13 1 M44 52 q7 5 13 1 M64 52 q7 5 13 1 M78 40 q6 5 12 2"/></g>
      <path d="M14 96 q-8 2-10-5 q8-3 12 1Z" fill="#c98d3e"/>
      <ellipse cx="87" cy="29" rx="15" ry="12" fill="#8a5a24" stroke="#6e4214" stroke-width="2.2"/>
      <path d="M76 20 Q86 10 96 18 Q87 16 76 20Z" fill="#c73e2e"/>
      <circle cx="91" cy="25" r="3.6" fill="#ffd94d"/><circle cx="91" cy="25" r="1.6" fill="#241640"/>
      <path d="M84 18 Q91 15 97 19" stroke="#6e4214" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M88 36 Q96 39 101 35" stroke="#6e4214" stroke-width="2.2" fill="none"/>
      <path d="M94 37 l2.4 5 2.6-4.6" fill="#fff7e0"/>
      <path d="M101 33 L114 28 M101 35 L113 39" stroke="#c73e2e" stroke-width="2.6" stroke-linecap="round"/>`,
    thief: `<path d="M60 8 Q92 24 90 58 L94 100 L26 100 L30 58 Q28 24 60 8Z" fill="#3c4a3a" stroke="#1d261d" stroke-width="2.6"/>
      <path d="M60 16 Q82 28 81 56 L84 94 L36 94 L39 56 Q38 28 60 16Z" fill="#4a5c47" opacity="0.8"/>
      <g fill="#ffd94d" opacity="0.9">
        <path d="M42 68 l1.8 3.8 3.8 1.8 -3.8 1.8 -1.8 3.8 -1.8-3.8 -3.8-1.8 3.8-1.8Z"/>
        <path d="M60 82 l1.8 3.8 3.8 1.8 -3.8 1.8 -1.8 3.8 -1.8-3.8 -3.8-1.8 3.8-1.8Z"/>
        <path d="M76 64 l1.5 3.2 3.2 1.5 -3.2 1.5 -1.5 3.2 -1.5-3.2 -3.2-1.5 3.2-1.5Z"/></g>
      <circle cx="60" cy="42" r="18" fill="#141c14"/>
      <path d="M42 36 Q60 28 78 36 L78 44 Q60 37 42 44Z" fill="#1d261d"/>
      <circle cx="52" cy="41" r="3.4" fill="#ffd94d"/><circle cx="68" cy="41" r="3.4" fill="#ffd94d"/>
      <circle cx="52" cy="41" r="1.4" fill="#141c14"/><circle cx="68" cy="41" r="1.4" fill="#141c14"/>
      <path d="M50 56 Q60 61 70 56" stroke="#7fae4c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M34 76 Q60 84 86 76" stroke="#b06a2c" stroke-width="5" fill="none"/>
      <rect x="54" y="74" width="12" height="9" rx="2" fill="#d9a51f"/>
      <circle cx="92" cy="78" r="13" fill="#e8dcc0" stroke="#b06a2c" stroke-width="2.2"/>
      <path d="M85 68 Q92 58 99 68 M87 80 q5 4 10 0" stroke="#b06a2c" stroke-width="2.6" fill="none"/>
      <path d="M92 88 q4 7 0 10 q-4-3 0-10Z" fill="#f6d98a"/>
      <path d="M32 60 Q18 70 16 84" stroke="#3c4a3a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    keeper: `<path d="M96 44 L110 14" stroke="#b06a2c" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="112" cy="11" rx="7" ry="4.6" fill="#8a5a24" transform="rotate(-38 112 11)"/>
      <path d="M26 52 L94 52 L85 102 L35 102Z" fill="#123a63" stroke="#0b2745" stroke-width="2.6"/>
      <ellipse cx="60" cy="52" rx="34" ry="8.5" fill="#2e6fb0" stroke="#7fb6e8" stroke-width="2"/>
      <ellipse cx="60" cy="52" rx="24" ry="5" fill="#123a63"/>
      <g fill="none" stroke="#7fb6e8" stroke-width="2.4" opacity="0.9">
        <path d="M34 72 a13 10 0 0 1 26 0"/><path d="M60 72 a13 10 0 0 1 26 0"/>
        <path d="M40 88 a11 8.5 0 0 1 22 0"/><path d="M62 88 a11 8.5 0 0 1 22 0"/></g>
      <path d="M28 62 L92 62 M33 96 L87 96" stroke="#b06a2c" stroke-width="3.4"/>
      <circle cx="47" cy="80" r="3.4" fill="#bfe0f7" opacity="0.85"/><circle cx="72" cy="66" r="2.6" fill="#bfe0f7" opacity="0.85"/>
      <circle cx="60" cy="27" r="14" fill="#c98d5e" stroke="#8a5a34" stroke-width="2"/>
      <path d="M44 22 Q60 4 76 22 L76 28 Q60 20 44 28Z" fill="#5e3410"/>
      <path d="M74 14 q10-6 14 2 q-8 4-14-2Z" fill="#7a3b16"/>
      <circle cx="54" cy="28" r="2.2" fill="#241640"/><circle cx="66" cy="28" r="2.2" fill="#241640"/>
      <path d="M49 23 Q54 20 58 23 M62 23 Q66 20 71 23" stroke="#5e3410" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M52 38 Q60 44 68 38 Q66 47 60 48 Q54 47 52 38Z" fill="#3a3a3a"/>
      <path d="M38 44 Q26 54 28 66 M82 42 Q94 46 98 40" stroke="#7a3b16" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M40 40 q-4-8 2-13 M80 38 q5-8 0-14" stroke="#bfe0f7" stroke-width="2.2" fill="none" opacity="0.7"/>`,
    golem: `<rect x="12" y="40" width="20" height="46" rx="8" fill="#8f774f" stroke="#5e4a26" stroke-width="2.4"/>
      <rect x="88" y="40" width="20" height="46" rx="8" fill="#8f774f" stroke="#5e4a26" stroke-width="2.4"/>
      <circle cx="22" cy="90" r="10" fill="#7a6540" stroke="#5e4a26" stroke-width="2.2"/>
      <circle cx="98" cy="90" r="10" fill="#7a6540" stroke="#5e4a26" stroke-width="2.2"/>
      <rect x="32" y="32" width="56" height="56" rx="9" fill="#a8906a" stroke="#5e4a26" stroke-width="2.6"/>
      <rect x="42" y="8" width="36" height="30" rx="7" fill="#bfa87e" stroke="#5e4a26" stroke-width="2.6"/>
      <path d="M38 40 L56 56 L46 74 M84 42 L68 60 L80 80 M52 12 L60 26 L54 34" stroke="#5e4a26" stroke-width="2.8" fill="none" stroke-linejoin="round"/>
      <g fill="none" stroke="#f6d98a" stroke-width="2.2">
        <ellipse cx="52" cy="62" rx="8" ry="5.4"/><ellipse cx="68" cy="62" rx="8" ry="5.4"/>
        <ellipse cx="60" cy="54" rx="5.4" ry="7"/><ellipse cx="60" cy="70" rx="5.4" ry="7"/></g>
      <circle cx="60" cy="62" r="3.4" fill="#ff7a3c"/>
      <circle cx="52" cy="22" r="4" fill="#ff7a3c"/><circle cx="68" cy="22" r="4" fill="#ff7a3c"/>
      <circle cx="52" cy="22" r="1.7" fill="#5e1a05"/><circle cx="68" cy="22" r="1.7" fill="#5e1a05"/>
      <path d="M44 15 L58 18 M76 15 L62 18" stroke="#5e4a26" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M50 32 h20 M54 32 v-4 M60 32 v-4 M66 32 v-4" stroke="#5e4a26" stroke-width="2.4"/>
      <path d="M44 88 l-3 12 M76 88 l3 12" stroke="#8f774f" stroke-width="11" stroke-linecap="round"/>
      <path d="M36 36 q-3 9 1 14 M84 34 q4 9 0 15" stroke="#e8dcc0" stroke-width="3" fill="none" opacity="0.8"/>`,
    tempest: `<path d="M24 68 a19 16 0 0 1 6-31 a23 19 0 0 1 42-9 a21 17 0 0 1 25 17 a17 14 0 0 1-4 23Z" fill="#2e6fb0" stroke="#123a63" stroke-width="2.6"/>
      <path d="M32 62 a15 12 0 0 1 30 0 M58 48 a15 12 0 0 1 30 0 M44 34 a13 10 0 0 1 26 0" stroke="#dff1ff" stroke-width="3" fill="none" opacity="0.9"/>
      <path d="M38 58 a10 8 0 0 1 20 0 M64 44 a10 8 0 0 1 20 0" stroke="#7fb6e8" stroke-width="2.2" fill="none"/>
      <path d="M42 44 L56 49 M82 44 L68 49" stroke="#123a63" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="50" cy="54" r="4.2" fill="#fff"/><circle cx="74" cy="54" r="4.2" fill="#fff"/>
      <circle cx="50" cy="55" r="1.9" fill="#123a63"/><circle cx="74" cy="55" r="1.9" fill="#123a63"/>
      <path d="M54 66 Q62 61 70 66" stroke="#123a63" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 70 L52 88 L61 88 L54 104 L72 82 L63 82 L70 70Z" fill="#ffd94d" stroke="#d9a51f" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M34 76 L28 92 M44 78 L38 94 M88 76 L82 92 M97 74 L92 88" stroke="#7fb6e8" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M14 52 q8-6 14 0 M96 34 q8-5 13 1" stroke="#bfe0f7" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    duelist: `<path d="M14 10 L104 82" stroke="#e8dcc0" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M106 10 L26 80" stroke="#c9b98f" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M22 20 L34 30 M98 20 L86 30" stroke="#d9a51f" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 38 L50 72 L38 102 M60 38 L71 70 L86 100" stroke="#6e1a10" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M44 36 L76 36 L72 66 L48 66Z" fill="#8f2415" stroke="#5e1408" stroke-width="2.4"/>
      <path d="M46 62 L74 40" stroke="#ffd94d" stroke-width="7"/>
      <path d="M50 64 Q58 52 54 42 M64 64 Q72 54 68 44" stroke="#f2e7c9" stroke-width="2.4" fill="none" opacity="0.9"/>
      <path d="M46 42 Q34 52 26 48 M74 42 Q88 50 96 44" stroke="#c98d5e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="24" r="13" fill="#c98d5e" stroke="#8a5a34" stroke-width="2"/>
      <path d="M46 18 Q60 8 74 18 L74 24 Q60 16 46 24Z" fill="#c73e2e"/>
      <path d="M74 16 q12-4 16 4 q-9 5-16-1Z M46 16 q-11-5-15 3 q8 5 15 0Z" fill="#8f2415"/>
      <circle cx="60" cy="15" r="3" fill="#ffd94d"/>
      <circle cx="54" cy="26" r="2.1" fill="#241640"/><circle cx="66" cy="26" r="2.1" fill="#241640"/>
      <path d="M49 21 L58 24 M71 21 L62 24" stroke="#5e1408" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M55 33 Q60 30 66 33" stroke="#5e1408" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M20 92 q14-8 26-2 M78 94 q14-6 24 0" stroke="#c73e2e" stroke-width="2.6" fill="none" opacity="0.65"/>`,
    queen: `<g stroke="#d9a51f" stroke-width="2.6" opacity="0.5" stroke-linecap="round">
        <path d="M60 4 V1 M28 16 L22 8 M92 16 L98 8 M14 44 H4 M106 44 h10 M22 76 L13 82 M98 76 l9 6"/></g>
      <circle cx="60" cy="46" r="43" fill="none" stroke="#d9a51f" stroke-width="2" opacity="0.45"/>
      <circle cx="60" cy="46" r="37" fill="rgba(255,244,214,0.35)"/>
      <path d="M44 22 Q30 58 26 102 L42 102 Q42 56 48 30Z M76 22 Q90 58 94 102 L78 102 Q78 56 72 30Z" fill="rgba(233,226,210,0.65)"/>
      <path d="M60 32 L96 102 L24 102Z" fill="#e9e2d2" stroke="#a99a78" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M60 32 L80 102 L40 102Z" fill="#f4eedd"/>
      <path d="M60 32 L68 102 L52 102Z" fill="#ffffff" opacity="0.75"/>
      <g fill="none" stroke="#8aa3bd" stroke-width="2" opacity="0.8">
        <ellipse cx="51" cy="72" rx="7" ry="4.6"/><ellipse cx="65" cy="72" rx="7" ry="4.6"/>
        <ellipse cx="58" cy="65" rx="4.6" ry="6"/><ellipse cx="58" cy="79" rx="4.6" ry="6"/>
        <path d="M36 92 a10 8 0 0 1 20 0"/><path d="M64 92 a10 8 0 0 1 20 0"/>
        <path d="M42 56 Q52 48 48 40 M72 58 Q80 50 76 42"/></g>
      <g fill="#b9c6d4" opacity="0.9">
        <path d="M44 86 l1.7 3.6 3.6 1.7 -3.6 1.7 -1.7 3.6 -1.7-3.6 -3.6-1.7 3.6-1.7Z"/>
        <path d="M74 80 l1.5 3.2 3.2 1.5 -3.2 1.5 -1.5 3.2 -1.5-3.2 -3.2-1.5 3.2-1.5Z"/></g>
      <path d="M26 102 q8-7 17 0 q8-7 17 0 q8-7 17 0 q8-7 17 0" fill="none" stroke="#a99a78" stroke-width="2.6"/>
      <path d="M48 34 Q60 42 72 34 L70 50 Q60 56 50 50Z" fill="#cfc4ab" stroke="#a99a78" stroke-width="2"/>
      <path d="M50 40 Q36 50 30 64 M70 40 Q84 34 94 24" stroke="#e9e2d2" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M94 24 L104 8" stroke="#a99a78" stroke-width="4.4" stroke-linecap="round"/>
      <circle cx="106" cy="7" r="7" fill="#ffffff" stroke="#a99a78" stroke-width="2"/>
      <path d="M101 3 L106 8 L103 12 M106 8 L111 6" stroke="#8aa3bd" stroke-width="1.7" fill="none"/>
      <path d="M46 20 Q44 40 48 52 M74 20 Q76 40 72 52" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="24" r="13.5" fill="#f7efdb" stroke="#c9b98f" stroke-width="2"/>
      <path d="M43 17 L46 3 L54 12 L60 1 L66 12 L74 3 L77 17 Q60 10 43 17Z" fill="#d9a51f" stroke="#8a6405" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="60" cy="8" r="3" fill="#c73e2e"/><circle cx="49" cy="11" r="2.3" fill="#2e6fb0"/><circle cx="71" cy="11" r="2.3" fill="#2e6fb0"/>
      <path d="M49 21 Q54 18 58 21 M62 21 Q66 18 71 21" stroke="#6e5a8a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="54" cy="25" r="2.5" fill="#123a63"/><circle cx="66" cy="25" r="2.5" fill="#123a63"/>
      <path d="M50 23 l-3-2 M70 23 l3-2" stroke="#123a63" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M55 33 Q60 36 65 33" stroke="#b06a8a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M52 42 Q60 48 68 42" stroke="#d9a51f" stroke-width="2.4" fill="none"/>
      <circle cx="60" cy="47" r="2.8" fill="#d9a51f"/>`,
  };
  const crackleInk = { queen: 'rgba(110,90,138,0.5)', sprite: 'rgba(110,82,5,0.45)', golem: 'rgba(94,74,38,0.5)' }[art]
    || 'rgba(255,244,214,0.5)';
  // Deterministic wax-crackle: fine jagged hairlines, seeded per foe, clipped to the silhouette.
  let seed = [...art].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let crackle = '';
  for (let i = 0; i < 16; i++) {
    let x = 14 + rand() * 92, y = 8 + rand() * 88;
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (let j = 0; j < 3; j++) { x += (rand() - 0.5) * 26; y += (rand() - 0.35) * 20; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    crackle += `<path d="${d}"/>`;
  }
  const key = bodies[art] ? art : 'sprite';
  return `<svg viewBox="0 0 120 108" class="enemy-art" aria-hidden="true">
    <defs><clipPath id="foe-clip-${key}">${clips[key]}</clipPath></defs>
    <ellipse cx="60" cy="103" rx="36" ry="5.5" fill="rgba(60,40,10,0.28)"/>
    ${bodies[key]}
    <g clip-path="url(#foe-clip-${key})" fill="none" stroke="${crackleInk}" stroke-width="1.1">${crackle}</g>
  </svg>`;
}

function artisanArtSvg() {
  return `<svg viewBox="0 0 120 108" class="enemy-art" aria-hidden="true">
    <circle cx="52" cy="26" r="14" fill="#c98d5e"/>
    <path d="M36 20 Q52 4 68 20 L68 26 L36 26Z" fill="#123a63"/>
    <path d="M52 40 L44 100 L64 100 L60 52 L86 66" stroke="#7a3b16" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M86 66 L98 78" stroke="#d9a51f" stroke-width="4" stroke-linecap="round"/>
    <circle cx="100" cy="80" r="3.4" fill="#ffd94d"/>
    <path d="M14 100 Q14 78 24 78 Q34 78 34 100Z" fill="#5e3410"/>
    <path d="M24 58 Q30 68 24 76 Q18 68 24 58Z" fill="#ff9d2e"/>
  </svg>`;
}

function hpBarHtml(hp, maxHp, extraClass = '') {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hp-bar ${extraClass}"><div class="hp-fill" style="width:${pct}%"></div>
    <span class="hp-text">♥ ${hp}/${maxHp}</span></div>`;
}

function statusChipsHtml(pairs) {
  return pairs.filter(([, n]) => n > 0)
    .map(([icon, n, label]) => `<span class="status-chip" title="${label}">${icon} ${label} ${n}</span>`).join('');
}

export function renderTopBarHtml(game) {
  const relics = game.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}${game.relics.length > 5 ? '' : ' ' + esc(r.name)}</span>`;
  }).join('') || '<span class="relic-none">No relics yet</span>';
  const potions = game.potions.map((id, i) => id
    ? `<button class="potion-btn" data-act="potion" data-i="${i}" title="${esc(POTION_BY_ID[id].name)}: ${esc(POTION_BY_ID[id].text)}">${POTION_BY_ID[id].icon} ${esc(POTION_BY_ID[id].name)}</button>`
    : '<span class="potion-empty">· empty ·</span>').join('');
  return `<header class="top-bar">
    <div class="brand"><span class="brand-title">${GAME_TITLE}</span>
      <span class="brand-sub">Batik Deckbuilder</span></div>
    <div class="top-stat hp-stat">♥ HP <b>${game.hp}/${game.maxHp}</b></div>
    <div class="top-stat">🪙 Gold <b>${game.gold}</b></div>
    <button class="top-stat deck-btn" data-act="deck" title="View your deck">🂠 Deck <b>${game.deck.length}</b></button>
    <div class="top-stat">Room <b>${Math.min(15, countClearedRooms(game.map)
      + (game.currentRoomId != null && !game.map.find((n) => n.id === game.currentRoomId)?.done ? 1 : 0))}/15</b></div>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
  </header>`;
}

export function renderMiniMapHtml(game) {
  const reachable = reachableRoomIds(game.map, game.currentRoomId);
  const byId = Object.fromEntries(game.map.map((n) => [n.id, n]));
  const edges = game.map.flatMap((node) => node.next.map((nextId) => {
    const t = byId[nextId];
    return `<line x1="${node.x}" y1="${100 - node.y}" x2="${t.x}" y2="${100 - t.y}" class="map-edge"/>`;
  })).join('');
  const nodes = game.map.map((node) => {
    const meta = ROOM_META[node.type];
    const cls = ['map-node', node.type === 'boss' ? 'boss-node' : '', node.done ? 'done' : '', node.id === game.currentRoomId ? 'current' : '',
      reachable.includes(node.id) && !node.done ? 'reachable' : ''].join(' ');
    return `<g class="${cls}"><circle cx="${node.x}" cy="${100 - node.y}" r="${node.type === 'boss' ? 5.4 : 4.2}"
      fill="${node.done ? '#3a4a3a' : meta.color}"/><text x="${node.x}" y="${100 - node.y + 2.2}">${node.done ? '✓' : meta.icon}</text></g>`;
  }).join('');
  return `<div class="mini-map"><div class="panel-title">Workshop · 15 rooms</div>
    <svg viewBox="0 0 100 100" class="mini-map-svg">${edges}${nodes}</svg>
    <div class="mini-map-legend">⚔ Battle ☠ Elite 🕯 Rest<br>🪙 Shop ✦ Event ♛ Boss</div></div>`;
}

export function renderPatternTrackerHtml(game) {
  const combat = game.combat;
  const shortName = { kawung: 'Kawung', parang: 'Parang', mendung: 'Mendung', truntum: 'Truntum' };
  const shortBonus = { kawung: '+12 Wax', parang: '10 dmg to ALL foes', mendung: '4 Dye to ALL foes', truntum: 'Draw 2, +1 Energy' };
  const rows = Object.entries(MOTIFS).map(([motif, meta]) => {
    const count = combat ? combat.motifCount[motif] : 0;
    const pips = [0, 1, 2].map((i) => `<span class="pip ${i < count ? 'pip-on' : ''}" style="--motif:${meta.color}"></span>`).join('');
    return `<div class="pattern-row ${combat && combat.patternFlash === motif ? 'pattern-flash' : ''} ${count === 2 ? 'pattern-near' : ''}" style="--motif:${meta.color}">
      <span class="pattern-name" style="color:${meta.color}">${shortName[motif]}</span>
      <span class="pattern-count">${count}/3</span><span class="pattern-pips">${pips}</span>
      <span class="pattern-bonus">${shortBonus[motif]}</span></div>`;
  }).join('');
  return `<div class="pattern-tracker"><div class="panel-title">✦ Pattern · 3 = bonus</div>${rows}</div>`;
}

function renderEnemyCardHtml(game, foe) {
  const combat = game.combat;
  const intent = describeIntent(foe.intent, foe.strength);
  const targeting = combat.selectedHandIndex !== null && foe.hp > 0;
  const chips = statusChipsHtml([
    ['🛡', foe.guard, 'Guard'], ['☠', foe.dye, 'Dye'], ['⬆', foe.strength, 'Str'],
    ['⬇', foe.weak, 'Weak'], ['◎', foe.vuln, 'Vuln'],
  ]);
  return `<div class="enemy-card ${foe.def.tier === 'boss' ? 'enemy-card-boss' : ''} ${foe.hp <= 0 ? 'enemy-dead' : ''} ${foe.flash ? 'enemy-flash' : ''} ${targeting ? 'enemy-targetable' : ''}"
      ${targeting ? `data-act="target" data-i="${foe.index}" role="button"` : ''}>
    <div class="intent-banner" title="Next move: ${esc(intent.text)}">${intent.icon} ${esc(intent.text)}</div>
    ${enemyArtSvg(foe.def.art)}
    <div class="enemy-name">${esc(foe.name)}</div>
    ${hpBarHtml(foe.hp, foe.maxHp)}
    <div class="status-row">${chips || '<span class="status-none">no status</span>'}</div>
    ${targeting ? '<div class="target-hint">▼ click to target ▼</div>' : ''}
  </div>`;
}

function renderPlayerPanelHtml(game) {
  const combat = game.combat;
  const chips = statusChipsHtml([
    ['🕯', combat.wax, 'Wax'], ['☠', combat.dyeOnPlayer, 'Dye'], ['⬆', combat.strength, 'Str'],
    ['⬇', combat.weak, 'Weak'], ['◎', combat.vuln, 'Vuln'],
  ]);
  const powers = combat.powers.map((p) => `<span class="power-chip">✦ ${esc(p.name)}</span>`).join('');
  return `<div class="player-panel">
    ${artisanArtSvg()}
    <div class="player-info">
      <div class="enemy-name">The Batik Artisan</div>
      ${hpBarHtml(game.hp, game.maxHp, 'player-hp')}
      <div class="status-row">${chips || '<span class="status-none">no status</span>'}${powers}</div>
      <div class="pattern-hint">${patternHintText(game)}</div>
      <div class="heat-row" title="Heat fuels Truntum cards">🔥 Heat <b>${combat.heat}</b>
        <span class="heat-pips">${Array.from({ length: 9 }, (_, i) => `<span class="heat-pip ${i < combat.heat ? 'on' : ''}"></span>`).join('')}</span></div>
    </div>
  </div>`;
}

function patternHintText(game) {
  const counts = game.combat.motifCount;
  const near = Object.keys(counts).find((motif) => counts[motif] === 2);
  if (near) return `✦ One more ${MOTIFS[near].name} card completes the pattern: ${PATTERN_BONUSES[near].text}!`;
  const started = Object.keys(counts).filter((motif) => counts[motif] === 1);
  if (started.length) return `✦ Pattern building: ${started.map((m) => MOTIFS[m].name).join(' + ')} (3 of a motif = bonus)`;
  return '✦ Play 3 cards of one motif this turn for a Pattern bonus.';
}

function renderFloatersHtml(game) {
  return game.combat.floaters.map((f) =>
    `<div class="floater floater-${f.kind} floater-at-${f.target}">${esc(f.text)}</div>`).join('');
}

export function renderCombatScreenHtml(game) {
  const combat = game.combat;
  const hand = combat.hand.map((instance, i) => renderCardHtml(instance, {
    action: 'card', index: i, keyHint: i < 5 ? `key ${i + 1}` : '',
    selected: combat.selectedHandIndex === i,
    unaffordable: !canAffordCard(game, instance),
  })).join('');
  const energyPips = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="energy-pip ${i < combat.energy ? 'on' : ''}"></span>`).join('');
  const log = combat.log.map((line) => `<div class="log-line">${esc(line)}</div>`).join('');
  const glossary = STATUS_GLOSSARY.map(([term, def]) =>
    `<div class="gloss-row"><b>${term}</b> ${def}</div>`).join('');
  return `<div class="combat-layout">
    <aside class="side-panel left-panel">${renderMiniMapHtml(game)}${renderPatternTrackerHtml(game)}</aside>
    <section class="arena">
      ${clothBackdropSvg()}
      <div class="arena-banner">${combat.roomType === 'boss' ? '♛ FINAL ROOM — THE BLEACHING QUEEN ♛'
        : combat.roomType === 'elite' ? '☠ ELITE FOE ☠' : `Turn ${combat.turn} · read the intents, plan the pattern`}</div>
      <div class="enemy-row">${combat.enemies.map((foe) => renderEnemyCardHtml(game, foe)).join('')}</div>
      ${renderPlayerPanelHtml(game)}
      ${renderFloatersHtml(game)}
    </section>
    <aside class="side-panel right-panel">
      <div class="panel-title">Battle log</div><div class="battle-log">${log}</div>
      <div class="panel-title">Status guide</div><div class="glossary">${glossary}</div>
    </aside>
  </div>
  <div class="hand-bar">
    <div class="pile-box">
      <div class="energy-counter" title="Energy refills each turn">
        <span class="energy-label">ENERGY</span>
        <span class="energy-value">${combat.energy}/${combat.maxEnergy}</span>
        <span class="energy-pips">${energyPips}</span></div>
      <div class="pile-counts">
        <span title="Draw pile">🂠 Draw <b>${combat.drawPile.length}</b></span>
        <span title="Discard pile">♻ Discard <b>${combat.discardPile.length}</b></span>
        <span title="Exhausted cards">✕ Exhaust <b>${combat.exhaustPile.length}</b></span>
      </div>
    </div>
    <div class="hand-row">${hand || '<div class="hand-empty">Hand empty — end the turn.</div>'}</div>
    <div class="turn-box">
      <button class="end-turn-btn" data-act="end-turn">END TURN ▶</button>
      <div class="turn-hint">keys 1–5 play · E end turn<br>M map · Esc cancel</div>
    </div>
  </div>`;
}

export function renderMapScreenHtml(game) {
  const reachable = reachableRoomIds(game.map, game.currentRoomId);
  const byId = Object.fromEntries(game.map.map((n) => [n.id, n]));
  const edges = game.map.flatMap((node) => node.next.map((nextId) => {
    const t = byId[nextId];
    const active = node.id === game.currentRoomId || (game.currentRoomId === null && node.layer === 0);
    return `<line x1="${node.x * 8}" y1="${560 - node.y * 5.6}" x2="${t.x * 8}" y2="${560 - t.y * 5.6}"
      class="map-edge ${active ? 'map-edge-active' : ''}"/>`;
  })).join('');
  const nodes = game.map.map((node) => {
    const meta = ROOM_META[node.type];
    const canEnter = reachable.includes(node.id) && !node.done;
    const cls = ['big-node', node.type === 'boss' ? 'boss-node' : '', node.done ? 'done' : '', node.id === game.currentRoomId ? 'current' : '',
      canEnter ? 'reachable' : ''].join(' ');
    return `<g class="${cls}" ${canEnter ? `data-act="room" data-i="${node.id}" role="button"` : ''}>
      ${node.type === 'boss' ? `<circle cx="${node.x * 8}" cy="${560 - node.y * 5.6}" r="36" class="boss-halo"/>` : ''}
      <circle cx="${node.x * 8}" cy="${560 - node.y * 5.6}" r="${node.type === 'boss' ? 29 : 22}"
        fill="${node.done ? '#33402f' : meta.color}"/>
      <text x="${node.x * 8}" y="${560 - node.y * 5.6 + 7}" class="big-node-icon">${node.done ? '✓' : meta.icon}</text>
      <text x="${node.x < 50 ? node.x * 8 + 30 : node.x * 8 - 30}" y="${560 - node.y * 5.6 + 5}"
        class="big-node-label" style="text-anchor:${node.x < 50 ? 'start' : 'end'}">${meta.label}</text></g>`;
  }).join('');
  const legend = Object.values(ROOM_META).map((m) =>
    `<span class="legend-item" style="--room:${m.color}">${m.icon} ${m.label}</span>`).join('');
  const deckMotifs = Object.entries(MOTIFS).map(([motif, meta]) => {
    const count = game.deck.filter((inst) => CARD_BY_ID[inst.id].motif === motif).length;
    return `<span class="deck-motif" style="color:${meta.color}">${meta.name} × ${count}</span>`;
  }).join('');
  return `<div class="map-layout">
    <section class="map-main">${clothBackdropSvg()}
      <h2 class="screen-title">The Night Workshop — choose your next room</h2>
      <svg viewBox="0 0 800 600" class="big-map-svg">${edges}${nodes}</svg>
    </section>
    <aside class="side-panel map-side">
      <div class="panel-title">Room legend</div><div class="legend">${legend}</div>
      <div class="panel-title">Your deck · ${game.deck.length} cards</div>
      <div class="deck-motifs">${deckMotifs}</div>
      <div class="panel-title">The craft</div>
      <div class="glossary">
        <div class="gloss-row"><b>Wax</b> blocks and splashes back, melts 2/turn.</div>
        <div class="gloss-row"><b>Dye</b> ticks every turn until it fades.</div>
        <div class="gloss-row"><b>Pattern</b> 3 cards of one motif in a turn = bonus.</div>
        <div class="gloss-row"><b>Heat</b> candle fuel for Truntum finishers.</div>
        <div class="gloss-row">Reach the ♛ Boss in room 15 to finish the cloth.</div>
      </div>
      ${game.message ? `<div class="message-banner">${esc(game.message)}</div>` : ''}
    </aside>
  </div>`;
}

export function renderRewardScreenHtml(game) {
  const reward = game.reward;
  const cards = reward.cards.map((id, i) =>
    renderCardHtml({ id, up: false }, { action: 'reward-card', index: i })).join('');
  const deckMotifs = Object.entries(MOTIFS).map(([motif, meta]) => {
    const count = game.deck.filter((inst) => CARD_BY_ID[inst.id].motif === motif).length;
    return `<div class="pattern-row"><span class="pattern-name" style="color:${meta.color}">${meta.name}</span>
      <span class="pattern-bonus">${count} cards · pattern: ${PATTERN_BONUSES[motif].text}</span></div>`;
  }).join('');
  const relicList = game.relics.map((id) =>
    `<div class="gloss-row">${RELIC_BY_ID[id].icon} <b>${esc(RELIC_BY_ID[id].name)}</b> — ${esc(RELIC_BY_ID[id].text)}</div>`).join('');
  const cleared = countClearedRooms(game.map);
  const roomPips = [...game.map].sort((a, b) => a.layer - b.layer || a.id - b.id).map((node) => {
    const meta = ROOM_META[node.type];
    const cls = node.type === 'boss' ? 'cloth-pip-boss' : node.done ? 'cloth-pip-done' : '';
    return `<span class="cloth-pip ${cls}" title="${meta.label}">${node.done && node.type !== 'boss' ? '✓' : meta.icon}</span>`;
  }).join('');
  const motifBars = Object.entries(MOTIFS).map(([motif, meta]) => {
    const count = game.deck.filter((inst) => CARD_BY_ID[inst.id].motif === motif).length;
    const pct = game.deck.length ? Math.round((count / game.deck.length) * 100) : 0;
    return `<div class="motif-bar-row"><span class="motif-bar-name" style="color:${meta.color}">${meta.name}</span>
      <span class="motif-bar-track"><span class="motif-bar-fill" style="width:${pct}%;background:${meta.color}"></span></span>
      <span class="motif-bar-count">${count} cards · ${pct}%</span></div>`;
  }).join('');
  const synergy = game.relics.includes('pattern-loom') && game.relics.includes('deep-vat')
    ? 'Pattern Loom heals on every pattern · Deep Vat makes each Dye tick harder — complete patterns, then let the dye work.'
    : game.relics.includes('pattern-loom')
      ? 'Pattern Loom heals on every completed pattern — draft toward 3-of-a-motif turns.'
      : 'Draft toward one motif: 3 cards of a kind in a turn triggers its Pattern bonus.';
  return `<div class="choice-layout">${clothBackdropSvg()}
    <div class="reward-layout">
      <div class="reward-main">
        <div class="cloth-banner">
          <div class="cloth-banner-head"><span>✦ THE CLOTH SO FAR</span>
            <span>${cleared}/15 rooms woven · ${15 - cleared} to the Queen ♛</span></div>
          <div class="cloth-progress"><div class="cloth-progress-fill" style="width:${Math.round((cleared / 15) * 100)}%"></div></div>
          <div class="cloth-pips">${roomPips}</div>
          <div class="cloth-banner-cols">
            <div class="motif-bars"><div class="cloth-banner-sub">Deck by motif — pattern fuel</div>${motifBars}</div>
            <div class="cloth-synergy"><div class="cloth-banner-sub">Relic synergy (${game.relics.length}/12)</div>
              <div>${synergy}</div>
              <div class="cloth-synergy-stats">HP <b>${game.hp}/${game.maxHp}</b> · Gold <b>${game.gold}</b> · Deck <b>${game.deck.length}</b></div></div>
          </div>
        </div>
        <h2 class="screen-title">Victory — the cloth grows richer</h2>
        <div class="reward-summary">🪙 +${reward.gold} gold ${reward.relic ? `· Relic found: ${RELIC_BY_ID[reward.relic].icon} ${esc(RELIC_BY_ID[reward.relic].name)}` : ''}
          ${reward.potion ? `· Potion: ${POTION_BY_ID[reward.potion].icon} ${esc(POTION_BY_ID[reward.potion].name)}` : ''}</div>
        <div class="choice-subtitle">Choose 1 card to weave into your deck (${game.deck.length} cards now)</div>
        <div class="choice-row">${cards}</div>
        <button class="big-btn secondary" data-act="skip-reward">Skip — keep the deck lean</button>
      </div>
      <aside class="side-panel reward-side">
        <div class="panel-title">Your deck by motif</div>${deckMotifs}
        <div class="panel-title">Relics (${game.relics.length}/12)</div>
        <div class="glossary">${relicList}</div>
        <div class="panel-title">Run progress</div>
        <div class="gloss-row">Rooms cleared <b>${countClearedRooms(game.map)}/15</b> · HP <b>${game.hp}/${game.maxHp}</b> · Gold <b>${game.gold}</b></div>
      </aside>
    </div>
  </div>`;
}

export function renderShopScreenHtml(game) {
  const shop = game.shop;
  const cards = shop.cards.map((offer, i) => offer.sold
    ? '<div class="card card-sold">SOLD</div>'
    : renderCardHtml({ id: offer.id, up: false }, { action: 'shop-card', index: i, price: offer.price })).join('');
  const relic = shop.relic && !shop.relicSold
    ? `<button class="shop-item" data-act="shop-relic">${RELIC_BY_ID[shop.relic].icon} <b>${esc(RELIC_BY_ID[shop.relic].name)}</b>
       <span>${esc(RELIC_BY_ID[shop.relic].text)}</span><span class="shop-price">🪙 ${shop.relicPrice}</span></button>`
    : '<div class="shop-item sold">Relic sold</div>';
  const potions = shop.potions.map((offer, i) => offer.sold
    ? '<div class="shop-item sold">Potion sold</div>'
    : `<button class="shop-item" data-act="shop-potion" data-i="${i}">${POTION_BY_ID[offer.id].icon} <b>${esc(POTION_BY_ID[offer.id].name)}</b>
       <span>${esc(POTION_BY_ID[offer.id].text)}</span><span class="shop-price">🪙 ${offer.price}</span></button>`).join('');
  return `<div class="choice-layout shop-layout">${clothBackdropSvg()}
    <h2 class="screen-title">🪙 The Dye Merchant — gold: ${game.gold}</h2>
    <div class="choice-row">${cards}</div>
    <div class="shop-row">${relic}${potions}
      <button class="shop-item" data-act="shop-remove" ${shop.removed ? 'disabled' : ''}>✂ <b>Unpick a card</b>
        <span>Remove 1 card from your deck forever.</span><span class="shop-price">🪙 ${shop.removePrice}</span></button>
    </div>
    <button class="big-btn" data-act="leave">Leave the shop ▶</button>
  </div>`;
}

export function renderRestScreenHtml(game) {
  return `<div class="choice-layout">${clothBackdropSvg()}
    <h2 class="screen-title">🕯 A quiet corner by the candle</h2>
    <div class="choice-subtitle">HP ${game.hp}/${game.maxHp} · Deck ${game.deck.length} cards · Room ${countClearedRooms(game.map)}/15 cleared</div>
    <div class="rest-row">
      <button class="rest-choice" data-act="rest-heal"><span class="rest-icon">♥</span><b>Rest &amp; mend</b>
        <span>Heal ${Math.round(game.maxHp * 0.3)} HP (30% of max).</span></button>
      <button class="rest-choice" data-act="rest-upgrade"><span class="rest-icon">✦</span><b>Refine a motif</b>
        <span>Upgrade 1 card in your deck (+damage / +wax / +dye).</span></button>
    </div>
  </div>`;
}

export function renderEventScreenHtml(game) {
  const event = game.event;
  const choices = event.choices.map((choice, i) =>
    `<button class="event-choice" data-act="event-choice" data-i="${i}"><b>${esc(choice.label)}</b>
     <span>${esc(choice.desc)}</span></button>`).join('');
  return `<div class="choice-layout">${clothBackdropSvg()}
    <h2 class="screen-title">${esc(event.title)}</h2>
    <p class="event-text">${esc(event.text)}</p>
    <div class="event-row">${choices}</div>
  </div>`;
}

export function renderEndScreenHtml(game) {
  const won = game.screen === 'victory';
  return `<div class="choice-layout end-layout">${clothBackdropSvg()}
    <div class="end-emblem">${won ? '♛' : '☠'}</div>
    <h2 class="screen-title end-title">${won ? 'THE CLOTH IS FINISHED' : 'THE COLOURS BLEED OUT'}</h2>
    <p class="event-text">${won
      ? 'The Bleaching Queen fades to plain cotton. Your batik — kawung, parang, mendung, truntum — will outlive the night.'
      : 'The workshop dims. The unfinished cloth slips back into the vat, waiting for another artisan.'}</p>
    <div class="end-stats">
      <span>Rooms cleared <b>${countClearedRooms(game.map)}/15</b></span>
      <span>Deck <b>${game.deck.length} cards</b></span>
      <span>Relics <b>${game.relics.length}</b></span>
      <span>Gold <b>${game.gold}</b></span>
      <span>Score <b>${game.score}</b></span>
    </div>
    <button class="big-btn" data-act="restart">↻ Weave a new run (seed ${game.seed})</button>
  </div>`;
}

export function renderDeckOverlayHtml(game) {
  const picking = game.pickMode;
  const cards = game.deck.map((instance, i) => renderCardHtml(instance, {
    small: true,
    action: picking ? 'pick-card' : null, index: i,
  })).join('');
  const title = picking === 'upgrade' ? 'Choose a card to upgrade ✦'
    : picking === 'remove' ? 'Choose a card to unpick ✂'
    : `Your deck — ${game.deck.length} cards`;
  return `<div class="overlay-backdrop"><div class="deck-overlay">
    <div class="overlay-head"><h3>${title}</h3>
      ${picking ? '' : '<button class="big-btn secondary" data-act="close-overlay">Close ✕</button>'}</div>
    <div class="deck-grid">${cards}</div>
  </div></div>`;
}

export function renderTitleOverlayHtml(game) {
  return `<div class="overlay-backdrop"><div class="title-overlay">
    <div class="title-motifs">${Object.keys(MOTIFS).map((m) => `<div class="title-motif-strip" style="background:${MOTIFS[m].deep}">${motifArtSvg(m, 190, 44)}</div>`).join('')}</div>
    <h1 class="game-title">${GAME_TITLE}</h1>
    <div class="game-subtitle">${GAME_SUBTITLE}</div>
    <p class="title-story">You are a batik artisan crossing a haunted night workshop.
      Wax your guard, dye your foes, complete motif patterns, and finish the cloth
      before The Bleaching Queen unmakes every colour.</p>
    <div class="title-rules">
      <span>🕯 <b>Wax</b> blocks &amp; splashes back</span>
      <span>☠ <b>Dye</b> ticks each turn</span>
      <span>✦ <b>Pattern</b> 3 of a motif = bonus</span>
      <span>🔥 <b>Heat</b> fuels finishers</span>
      <span>⚔ Read enemy <b>intents</b></span>
      <span>♛ 15 rooms to the Boss</span>
    </div>
    <button class="big-btn title-begin" data-act="begin">▶ Begin the night's work</button>
    <div class="title-hint">Mouse or keys 1–5 · E end turn · M map · seed ${game.seed} (add ?seed=N for a new run)</div>
  </div></div>`;
}

export function renderGameHtml(game) {
  let screen = '';
  if (game.screen === 'combat') screen = renderCombatScreenHtml(game);
  else if (game.screen === 'map') screen = renderMapScreenHtml(game);
  else if (game.screen === 'reward') screen = renderRewardScreenHtml(game);
  else if (game.screen === 'shop') screen = renderShopScreenHtml(game);
  else if (game.screen === 'rest') screen = renderRestScreenHtml(game);
  else if (game.screen === 'event') screen = renderEventScreenHtml(game);
  else screen = renderEndScreenHtml(game);
  const overlay = game.showTitle ? renderTitleOverlayHtml(game)
    : (game.overlay === 'deck' || game.pickMode) ? renderDeckOverlayHtml(game) : '';
  return `${renderTopBarHtml(game)}<main class="stage-main ${game.screenShake ? 'shake' : ''}">${screen}</main>${overlay}`;
}
