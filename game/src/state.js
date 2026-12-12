// Run state for Ashen Deck: one mutable object the whole game reads,
// plus a seeded RNG so ?seed= runs (and screenshots) are reproducible.
import { STARTER_DECK } from './cards.js';

export const G = {
  screen: 'title',        // title | map | combat | reward | shop | rest | treasure | deck | over | victory
  seed: 1, rngState: 1,
  hp: 72, maxHp: 72, gold: 99,
  deck: [],               // [{id, upgraded}]
  relics: [],
  map: null,              // {rows: [[node]], edges: [[fromId,toId]], here: id|null, visited: Set}
  combat: null,           // see combat.js startCombat
  reward: null,           // {cards:[ids], gold, relic}
  shop: null,             // {cards:[{id,price,sold}], relics:[{id,price,sold}], removePrice, removed}
  stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, floors: 0 },
  log: '',
  banner: '',
  returnScreen: 'map',    // where the deck viewer returns to
  refresh: () => {},      // installed by main.js
};

export function seedRng(seed) {
  G.seed = seed >>> 0 || 1;
  G.rngState = G.seed;
}

/** mulberry32 — small deterministic PRNG. */
export function rng() {
  G.rngState = (G.rngState + 0x6D2B79F5) >>> 0;
  let t = G.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
export function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newRun(seed) {
  seedRng(seed);
  G.hp = 72; G.maxHp = 72; G.gold = 99;
  G.deck = STARTER_DECK.map((id) => ({ id, upgraded: false }));
  G.relics = [];
  G.combat = null; G.reward = null; G.shop = null;
  G.stats = { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, floors: 0 };
  G.log = '';
  G.screen = 'map';
}

export function hasRelic(id) { return G.relics.includes(id); }

export function heal(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
}

export function gainGold(amount) {
  const total = hasRelic('lucky_coin') ? Math.round(amount * 1.25) : amount;
  G.gold += total;
  G.stats.goldEarned += total;
  return total;
}
