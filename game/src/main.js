// Ashen Deck entry point: wires screens, input, shops, rests and rewards together.
// URL params: ?seed=N for a reproducible run; ?screen=combat|map|reward|boss
// stages a mid-run scene (used for the entry screenshots, handy for demos too).
import { G, newRun, rng, randInt, pick, shuffle, heal, gainGold } from './state.js';
import { cardView, cardPrice, rewardPool, RELICS } from './cards.js';
import { generateMap, nodeById, travelTo, reachableNodes } from './map.js';
import { startCombat, playCard, endTurn, makeReward, aliveEnemies } from './combat.js';
import { render, setActions } from './render.js';
import { sfx, toggleMute } from './audio.js';

function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'iron_heart') { G.maxHp += 12; heal(12); }
}

function afterAction() {
  render();
  const c = G.combat;
  if (G.screen === 'combat' && c && c.over && !G.transitioning) {
    G.transitioning = true;
    setTimeout(() => {
      G.transitioning = false;
      if (!c.won) { G.screen = 'over'; sfx.death(); }
      else {
        G.reward = makeReward();
        gainRelic(G.reward.relic);
        G.screen = 'reward';
        sfx.gold();
      }
      render();
    }, 1300);
  }
}
G.refresh = afterAction;

function startRun(seed) {
  newRun(seed ?? Math.floor(Math.random() * 1e9));
  generateMap();
  G.screen = 'map';
  render();
}

function enterNode(id) {
  const node = nodeById(id);
  travelTo(id);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type, node.row);
  } else if (node.type === 'rest') {
    G.screen = 'rest';
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'treasure') {
    const gold = gainGold(randInt(40, 75));
    const options = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
    const relic = rng() < 0.6 && options.length ? pick(options) : null;
    gainRelic(relic);
    G.treasure = { gold, relic };
    G.screen = 'treasure';
    sfx.gold();
  }
  render();
}

function openShop() {
  const pool = shuffle(rewardPool());
  const cards = [];
  for (const id of pool) {
    if (!cards.some((c) => c.id === id)) {
      cards.push({ id, price: cardPrice(id) + randInt(-8, 12), sold: false });
    }
    if (cards.length === 4) break;
  }
  const relicOptions = shuffle(Object.keys(RELICS).filter((r) => !G.relics.includes(r)));
  G.shop = {
    cards,
    relics: relicOptions.slice(0, 2).map((id) => ({ id, price: RELICS[id].price, sold: false })),
    removePrice: 75, removed: false,
  };
  G.log = 'Click a card or relic to buy it.';
  G.screen = 'shop';
}

function clickCard(handIdx) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  const inst = c.hand[handIdx];
  if (!inst) return;
  const card = cardView(inst.id, inst.upgraded);
  if (card.cost > c.energy) { G.log = `Not enough Energy for ${card.name} (needs ${card.cost}).`; render(); return; }
  if (card.target === 'enemy') {
    if (aliveEnemies().length === 1) {
      playCard(handIdx, aliveEnemies()[0][1]);
    } else if (c.armed === handIdx) {
      c.armed = null;
    } else {
      c.armed = handIdx;
      sfx.click();
    }
  } else {
    playCard(handIdx, null);
  }
  afterAction();
}

const actions = {
  start: () => startRun(),
  travel: (id) => enterNode(Number(id)),
  card: (id) => clickCard(Number(id)),
  enemy: (id) => {
    const c = G.combat;
    if (!c) return;
    const idx = Number(id);
    c.selected = idx;
    if (c.armed != null) playCard(c.armed, idx);
    afterAction();
  },
  endturn: () => { endTurn(); render(); },
  'reward-card': (id) => {
    const cardId = G.reward.cards[Number(id)];
    G.deck.push({ id: cardId, upgraded: false });
    sfx.card();
    finishReward();
  },
  'reward-skip': () => finishReward(),
  'buy-card': (id) => {
    const item = G.shop.cards[Number(id)];
    if (item.sold) return;
    if (G.gold < item.price) { G.log = 'Not enough gold for that card.'; render(); return; }
    G.gold -= item.price; item.sold = true;
    G.deck.push({ id: item.id, upgraded: false });
    G.log = `Bought ${cardView(item.id).name}. It joins your deck.`;
    sfx.gold(); render();
  },
  'buy-relic': (id) => {
    const item = G.shop.relics[Number(id)];
    if (item.sold) return;
    if (G.gold < item.price) { G.log = 'Not enough gold for that relic.'; render(); return; }
    G.gold -= item.price; item.sold = true;
    gainRelic(item.id);
    G.log = `Claimed the ${RELICS[item.id].name}.`;
    sfx.power(); render();
  },
  'remove-card': () => {
    if (G.shop.removed || G.gold < G.shop.removePrice) return;
    G.deckPick = 'remove';
    G.returnScreen = 'shop';
    G.screen = 'deck';
    render();
  },
  leave: () => { G.screen = 'map'; sfx.click(); render(); },
  'rest-heal': () => {
    const amt = Math.round(G.maxHp * 0.3);
    heal(amt);
    sfx.heal();
    G.screen = 'map';
    render();
  },
  'rest-upgrade': () => {
    G.deckPick = 'upgrade';
    G.returnScreen = 'map';
    G.screen = 'deck';
    render();
  },
  deck: () => {
    if (G.screen === 'deck') return;
    G.deckPick = null;
    G.returnScreen = G.screen;
    G.screen = 'deck';
    render();
  },
  'deck-card': (id) => {
    const idx = Number(id);
    if (G.deckPick === 'upgrade') {
      if (G.deck[idx].upgraded) { G.log = 'Already upgraded.'; return; }
      G.deck[idx].upgraded = true;
      sfx.power();
      G.deckPick = null;
      G.screen = 'map';
    } else if (G.deckPick === 'remove') {
      G.gold -= G.shop.removePrice;
      G.shop.removed = true;
      const [gone] = G.deck.splice(idx, 1);
      G.log = `Removed ${cardView(gone.id, gone.upgraded).name} from your deck.`;
      sfx.card();
      G.deckPick = null;
      G.screen = 'shop';
    }
    render();
  },
  'deck-close': () => {
    G.deckPick = null;
    G.screen = G.returnScreen || 'map';
    render();
  },
  mute: () => { toggleMute(); render(); },
};

function finishReward() {
  const wasBoss = G.reward && G.reward.kind === 'boss';
  G.reward = null;
  G.combat = null;
  G.screen = wasBoss ? 'victory' : 'map';
  if (wasBoss) sfx.win();
  render();
}

document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.id);
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (G.screen === 'combat' && G.combat) {
    if (/^[1-9]$/.test(key)) clickCard(Number(key) - 1);
    else if (key === 'e' || key === ' ') { ev.preventDefault(); endTurn(); render(); }
    else if (key === 'escape' && G.combat.armed != null) { G.combat.armed = null; render(); }
    else if (key === 'd') actions.deck();
  } else if (key === 'd' && G.screen !== 'title') actions.deck();
  else if (key === 'escape' && G.screen === 'deck') actions['deck-close']();
  else if (key === 'enter' && (G.screen === 'title' || G.screen === 'over' || G.screen === 'victory')) startRun();
});

// Drifting ember particles behind everything.
(function embers() {
  const layer = document.getElementById('embers');
  for (let i = 0; i < 42; i++) {
    const dot = document.createElement('div');
    dot.className = 'ember-dot';
    const size = 2 + Math.random() * 5;
    dot.style.width = dot.style.height = size + 'px';
    dot.style.left = Math.random() * 100 + 'vw';
    dot.style.animationDuration = 7 + Math.random() * 11 + 's';
    dot.style.animationDelay = -Math.random() * 14 + 's';
    layer.appendChild(dot);
  }
})();

// ---- staged scenes for screenshots / demos (?screen=…&seed=…) ----
function stageScene(screen, seed) {
  newRun(seed);
  generateMap();
  // A believable mid-run deck and relics.
  G.deck.push(
    { id: 'firestorm', upgraded: false }, { id: 'battle_trance', upgraded: true },
    { id: 'twin_fangs', upgraded: false }, { id: 'expose', upgraded: false },
    { id: 'heavy_swing', upgraded: true }, { id: 'second_wind', upgraded: false },
  );
  gainRelic('war_banner');
  gainRelic('ember_charm');
  G.gold = 214;
  // Walk a few rooms so the map shows progress.
  let here = G.map.rows[0][1].id;
  travelTo(here);
  for (let step = 0; step < 3; step++) {
    const next = reachableNodes();
    here = next[Math.min(1, next.length - 1)];
    travelTo(here);
  }

  if (screen === 'map') { G.hp = 54; G.screen = 'map'; }
  else if (screen === 'reward') {
    G.hp = 49;
    G.reward = { cards: ['inferno', 'ember_heart', 'flame_dance'], gold: 58, relic: 'blood_vial', kind: 'elite' };
    gainRelic('blood_vial');
    G.screen = 'reward';
  } else if (screen === 'boss') {
    G.hp = 47;
    startCombat('boss', 8);
    const c = G.combat;
    c.enemies[0].hp = 112;
    c.enemies[0].burn = 4; c.enemies[0].vuln = 2; c.enemies[0].str = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 14, hits: 2 };
    c.playerBlock = 11; c.playerStr = 3; c.turn = 6; c.energy = 4; c.maxEnergy = 3;
    c.hand = [
      { id: 'hollow_kings_wrath', upgraded: false }, { id: 'twin_fangs', upgraded: true },
      { id: 'iron_stance', upgraded: false }, { id: 'kindle', upgraded: false },
      { id: 'cinder_slash', upgraded: true },
    ];
    c.drawPile = c.drawPile.slice(0, 7);
    c.discard = [{ id: 'ash_guard' }, { id: 'ember_strike' }, { id: 'expose' }, { id: 'ash_guard' }, { id: 'ember_strike' }, { id: 'soot_wall' }];
    G.banner = '';
    G.log = 'The Hollow King winds up a double strike — 32 damage incoming. Block, burn, or kill him first.';
  } else { // combat (cover shot)
    G.hp = 58;
    startCombat('battle', 4);
    const c = G.combat;
    // Force the two-enemy showcase regardless of the encounter roll.
    if (c.enemies.length === 1) {
      c.enemies.push({ id: 'ember_spider', name: 'Ember Spider', hp: 21, maxHp: 31, block: 0, str: 0, vuln: 0, weak: 2, burn: 3, moveIdx: 1, intent: { kind: 'attack', dmg: 6, hits: 3 } });
    }
    c.enemies[0].hp = Math.max(14, c.enemies[0].maxHp - 17);
    c.enemies[0].burn = 3; c.enemies[0].vuln = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 12 };
    if (c.enemies[1]) c.enemies[1].intent = { kind: 'attack', dmg: 6, hits: 3 };
    c.playerBlock = 8; c.playerStr = 2; c.turn = 3; c.energy = 3;
    c.hand = [
      { id: 'cinder_slash', upgraded: true }, { id: 'twin_fangs', upgraded: false },
      { id: 'soot_wall', upgraded: false }, { id: 'expose', upgraded: false },
      { id: 'heavy_swing', upgraded: false },
    ];
    c.drawPile = c.drawPile.slice(0, 6);
    c.discard = [{ id: 'ember_strike' }, { id: 'ash_guard' }, { id: 'kindle' }, { id: 'ember_strike' }];
    G.banner = '';
    G.log = 'Intents read: 12 damage and 6×3 incoming. You have 8 Block and 3 Energy — choose well.';
  }
  render();
}

setActions(actions);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
if (params.get('screen')) stageScene(params.get('screen'), seed);
else { newRun(seed); generateMap(); G.screen = 'title'; render(); }
