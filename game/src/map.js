// The night workshop map: 15 branching rooms across 9 layers, boss in the last room.
// Room types: battle, elite, rest, shop, event, treasure, boss.

export const ROOM_META = {
  battle:   { icon: '⚔', label: 'Battle',   color: '#c73e2e' },
  elite:    { icon: '☠', label: 'Elite',    color: '#e07b1f' },
  rest:     { icon: '🕯', label: 'Rest',     color: '#7fae4c' },
  shop:     { icon: '🪙', label: 'Shop',     color: '#d9a51f' },
  event:    { icon: '✦', label: 'Event',    color: '#8a6fd6' },
  treasure: { icon: '🧰', label: 'Treasure', color: '#2e9db0' },
  boss:     { icon: '♛', label: 'BOSS',     color: '#5e2a84' },
};

const LAYER_SIZES = [1, 2, 2, 3, 2, 2, 1, 1, 1]; // 15 rooms, last one is the boss

export function generateWorkshopMap(rng) {
  const layers = [];
  let id = 0;
  LAYER_SIZES.forEach((size, layer) => {
    const row = [];
    for (let i = 0; i < size; i++) {
      row.push({
        id: id++, layer,
        x: size === 1 ? 50 : 16 + (68 * i) / (size - 1) + (rng() * 6 - 3),
        y: 6 + layer * 11,
        type: 'battle', next: [], done: false,
      });
    }
    layers.push(row);
  });
  // Connect each room to the nearest one or two rooms in the next layer.
  for (let layer = 0; layer < layers.length - 1; layer++) {
    for (const node of layers[layer]) {
      const sorted = [...layers[layer + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = sorted.slice(0, layers[layer + 1].length > 1 && rng() < 0.75 ? 2 : 1).map((n) => n.id);
    }
    // Guarantee every next-layer room is reachable from somewhere.
    for (const target of layers[layer + 1]) {
      if (!layers[layer].some((n) => n.next.includes(target.id))) {
        const nearest = [...layers[layer]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const nodes = layers.flat();
  // Assign room types: a fixed menu shuffled into the middle layers.
  const middle = nodes.filter((n) => n.layer >= 1 && n.layer <= 6);
  const menu = ['elite', 'shop', 'rest', 'event', 'treasure', 'elite', 'event', 'rest', 'battle', 'battle', 'battle'];
  for (let i = menu.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [menu[i], menu[j]] = [menu[j], menu[i]]; }
  middle.forEach((node, i) => { node.type = menu[i % menu.length]; });
  nodes.find((n) => n.layer === 7).type = 'rest'; // a breath before the Queen
  nodes[nodes.length - 1].type = 'boss';
  return nodes;
}

export function reachableRoomIds(nodes, currentId) {
  if (currentId === null || currentId === undefined) return [nodes[0].id];
  const current = nodes.find((n) => n.id === currentId);
  return current ? current.next : [];
}

export function countClearedRooms(nodes) {
  return nodes.filter((n) => n.done).length;
}
