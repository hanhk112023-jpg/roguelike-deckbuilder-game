// Branching descent map: 8 rows of rooms, then the Hollow King's throne.
// Every node links to 1-2 nodes in the next row; the run ends at the boss.
import { G, rng, pick } from './state.js';

export const NODE_META = {
  battle:   { icon: '⚔', label: 'Battle' },
  elite:    { icon: '💀', label: 'Elite' },
  rest:     { icon: '🔥', label: 'Rest Site' },
  shop:     { icon: '🪙', label: 'Merchant' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss:     { icon: '👑', label: 'The Hollow King' },
};

const ROWS = 8;

function nodeType(row) {
  if (row === 0) return 'battle';
  const roll = rng();
  // The row before the boss leans restful, but is not all campfires.
  if (row === ROWS - 1) return roll < 0.55 ? 'rest' : roll < 0.8 ? 'battle' : 'elite';
  if (row >= 2 && roll < 0.15) return 'elite';
  if (roll < 0.27) return 'rest';
  if (roll < 0.38) return 'shop';
  if (roll < 0.47) return 'treasure';
  return 'battle';
}

export function generateMap() {
  const rows = [];
  let id = 0;
  for (let r = 0; r < ROWS; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3-4 wide
    const row = [];
    for (let c = 0; c < count; c++) {
      row.push({
        id: id++, row: r, col: c,
        x: count === 1 ? 50 : 12 + (76 * c) / (count - 1) + (rng() * 6 - 3),
        y: 94 - r * 10.4,
        type: nodeType(r),
      });
    }
    rows.push(row);
  }
  const boss = { id: id++, row: ROWS, col: 0, x: 50, y: 7, type: 'boss' };
  rows.push([boss]);

  // Guarantee a rest and a shop somewhere in the middle rows.
  const mid = rows.slice(2, 6).flat();
  if (!mid.some((n) => n.type === 'shop')) pick(mid).type = 'shop';
  if (!mid.some((n) => n.type === 'rest')) pick(mid).type = 'rest';

  const edges = [];
  for (let r = 0; r < rows.length - 1; r++) {
    const cur = rows[r], next = rows[r + 1];
    const linked = new Set();
    for (const node of cur) {
      const sorted = next.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const targets = [sorted[0]];
      if (sorted[1] && rng() < 0.55) targets.push(sorted[1]);
      for (const t of targets) { edges.push([node.id, t.id]); linked.add(t.id); }
    }
    // No orphan rooms: every next-row node gets at least one path in.
    for (const t of next) {
      if (!linked.has(t.id)) {
        const from = cur.slice().sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0];
        edges.push([from.id, t.id]);
      }
    }
  }
  G.map = { rows, edges, here: null, visited: new Set() };
  return G.map;
}

export function nodeById(id) {
  for (const row of G.map.rows) for (const n of row) if (n.id === id) return n;
  return null;
}

/** Nodes the player may travel to right now. */
export function reachableNodes() {
  if (!G.map) return [];
  if (G.map.here === null) return G.map.rows[0].map((n) => n.id);
  return G.map.edges.filter(([from]) => from === G.map.here).map(([, to]) => to);
}

export function travelTo(id) {
  G.map.here = id;
  G.map.visited.add(id);
  G.stats.floors = Math.max(G.stats.floors, nodeById(id).row + 1);
}
