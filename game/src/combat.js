// Combat engine: turns, energy, piles, intents, status effects.
// Mutates G.combat and queues floating-number events in G.fx for render.js.
import { G, rng, randInt, pick, shuffle, hasRelic, heal, gainGold } from './state.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { cardView, rewardPool, RELICS } from './cards.js';
import { sfx } from './audio.js';

export function pushFx(target, text, cls = '') {
  (G.fx ||= []).push({ target, text, cls });
}

export function startCombat(kind, row) {
  const ids = encounterFor(kind, row, rng);
  const enemies = ids.map((id) => {
    const def = ENEMIES[id];
    const hp = randInt(def.hp[0], def.hp[1]) + (kind === 'elite' ? 14 : 0);
    return {
      id, name: def.name, hp, maxHp: hp, block: 0, str: 0,
      vuln: 0, weak: 0, burn: 0, moveIdx: Math.floor(rng() * def.moves.length),
      intent: null,
    };
  });
  G.combat = {
    kind, row, enemies,
    drawPile: shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3,
    playerBlock: hasRelic('stone_skin') ? 8 : 0,
    playerStr: hasRelic('war_banner') ? 1 : 0,
    playerWeak: 0, playerVuln: 0, energyPerTurn: 0,
    turn: 1, over: false, won: false, armed: null, selected: 0, busy: false,
  };
  if (hasRelic('ember_charm')) G.combat.energy += 1;
  for (const e of enemies) rollIntent(e);
  drawCards(hasRelic('scholars_lens') ? 6 : 5);
  G.screen = 'combat';
  G.banner = kind === 'boss' ? '👑 THE HOLLOW KING' : kind === 'elite' ? '💀 ELITE' : '⚔ BATTLE';
  G.log = kind === 'boss'
    ? 'The Hollow King rises. End his reign — or join it.'
    : 'Enemies telegraph their intents above their heads. Plan around them!';
}

export function rollIntent(enemy) {
  const moves = ENEMIES[enemy.id].moves;
  enemy.intent = moves[enemy.moveIdx % moves.length];
  enemy.moveIdx += 1;
}

/** Damage one hit of this enemy's intent would deal right now. */
export function intentDamage(enemy) {
  const c = G.combat;
  let dmg = enemy.intent.dmg + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c && c.playerVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(enemy, idx, raw) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  G.stats.damageDealt += dealt;
  pushFx(idx, blocked > 0 && dealt === 0 ? `🛡${blocked}` : `-${dealt}`, dealt === 0 ? 'block' : '');
  G.hitMark = idx;
  if (enemy.hp <= 0) { enemy.hp = 0; sfx.death(); }
  return dealt;
}

function damagePlayer(raw, sourceIdx) {
  const c = G.combat;
  const blocked = Math.min(c.playerBlock, raw);
  c.playerBlock -= blocked;
  const dealt = raw - blocked;
  G.hp -= dealt;
  pushFx('player', dealt === 0 ? `🛡${blocked}` : `-${dealt}`, dealt === 0 ? 'block' : '');
  G.hitMark = 'player';
  if (dealt > 0 && hasRelic('thorn_mail') && sourceIdx != null) {
    const e = c.enemies[sourceIdx];
    if (e && e.hp > 0) damageEnemy(e, sourceIdx, 3);
  }
  if (G.hp <= 0) { G.hp = 0; c.over = true; c.won = false; }
  return dealt;
}

export function aliveEnemies() {
  return G.combat.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
}

function checkWin() {
  const c = G.combat;
  if (!c.over && c.enemies.every((e) => e.hp <= 0)) {
    c.over = true; c.won = true;
    sfx.win();
  }
  return c.over;
}

/** Play hand[handIdx] at enemy targetIdx (ignored for self/all cards). Returns true if played. */
export function playCard(handIdx, targetIdx) {
  const c = G.combat;
  if (!c || c.over || c.busy) return false;
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const card = cardView(inst.id, inst.upgraded);
  if (card.cost > c.energy) { G.log = `Not enough Energy for ${card.name}.`; return false; }
  const targets = card.target === 'all'
    ? aliveEnemies()
    : card.target === 'enemy'
      ? [[c.enemies[targetIdx], targetIdx]].filter(([e]) => e && e.hp > 0)
      : [];
  if (card.target === 'enemy' && targets.length === 0) return false;

  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  c.armed = null;
  G.stats.cardsPlayed += 1;
  const fx = card.fx;
  sfx.card();

  let totalDealt = 0;
  for (const [enemy, idx] of targets) {
    if (fx.dmg) {
      let per = fx.dmg + c.playerStr;
      if (c.playerWeak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (fx.hits || 1); h++) {
        if (enemy.hp <= 0) break;
        totalDealt += damageEnemy(enemy, idx, Math.max(0, per));
        sfx.hit();
      }
    }
    if (enemy.hp > 0) {
      if (fx.burn) { enemy.burn += fx.burn; pushFx(idx, `🔥${fx.burn}`, 'gold'); sfx.burn(); }
      if (fx.vuln) { enemy.vuln += fx.vuln; pushFx(idx, `Vuln ${fx.vuln}`, 'gold'); }
      if (fx.weak) { enemy.weak += fx.weak; pushFx(idx, `Weak ${fx.weak}`, 'gold'); }
    }
  }
  if (fx.block) { c.playerBlock += fx.block; pushFx('player', `🛡+${fx.block}`, 'block'); sfx.block(); }
  if (fx.blockFromDmg && totalDealt > 0) {
    c.playerBlock += totalDealt; pushFx('player', `🛡+${totalDealt}`, 'block'); sfx.block();
  }
  if (fx.str) { c.playerStr += fx.str; pushFx('player', `💪+${fx.str}`, 'gold'); sfx.power(); }
  if (fx.energyPerTurn) { c.energyPerTurn += fx.energyPerTurn; pushFx('player', '⚡/turn', 'gold'); sfx.power(); }
  if (fx.heal) { heal(fx.heal); pushFx('player', `+${fx.heal}`, 'heal'); sfx.heal(); }
  if (fx.selfDmg) damagePlayer(fx.selfDmg, null);
  if (fx.energy) { c.energy += fx.energy; pushFx('player', `⚡+${fx.energy}`, 'gold'); }
  if (fx.draw) drawCards(fx.draw);

  if (card.type === 'power' || card.exhaust) c.exhausted.push(inst);
  else c.discard.push(inst);

  G.log = `Played ${card.name}.`;
  checkWin();
  return true;
}

/** End the player turn: enemies act on their intents, then a fresh hand. */
export function endTurn() {
  const c = G.combat;
  if (!c || c.over || c.busy) return;
  c.busy = true;
  c.armed = null;
  // Discard hand except Retain cards.
  c.hand = c.hand.filter((inst) => {
    if (cardView(inst.id, inst.upgraded).retain) return true;
    c.discard.push(inst);
    return false;
  });
  if (c.playerWeak > 0) c.playerWeak -= 1;
  if (c.playerVuln > 0) c.playerVuln -= 1;
  G.banner = 'ENEMY TURN';
  G.refresh();

  let delay = 650;
  for (const [enemy, idx] of aliveEnemies()) {
    setTimeout(() => { enemyAct(enemy, idx); G.refresh(); }, delay);
    delay += 750;
  }
  setTimeout(() => {
    if (checkWin() || G.hp <= 0) { c.busy = false; G.refresh(); return; }
    startPlayerTurn();
    c.busy = false;
    G.refresh();
  }, delay + 150);
}

function enemyAct(enemy, idx) {
  const c = G.combat;
  if (enemy.hp <= 0 || c.over) return;
  // Burn ticks before the enemy moves.
  if (enemy.burn > 0) {
    const tick = enemy.burn;
    enemy.burn -= 1;
    enemy.hp -= tick;
    pushFx(idx, `🔥-${tick}`, 'gold');
    G.hitMark = idx;
    sfx.burn();
    if (enemy.hp <= 0) { enemy.hp = 0; G.log = `${enemy.name} burns to ash!`; checkWin(); return; }
  }
  const intent = enemy.intent;
  if (intent.kind === 'attack') {
    for (let h = 0; h < (intent.hits || 1); h++) {
      if (G.hp <= 0) break;
      damagePlayer(intentDamage(enemy), idx);
      sfx.hit();
    }
    G.log = `${enemy.name} attacks!`;
  } else if (intent.kind === 'defend') {
    enemy.block += intent.block;
    pushFx(idx, `🛡+${intent.block}`, 'block');
    sfx.block();
    G.log = `${enemy.name} braces behind its guard.`;
  } else if (intent.kind === 'buff') {
    enemy.str += intent.str;
    pushFx(idx, `💪+${intent.str}`, 'gold');
    sfx.power();
    G.log = `${enemy.name} grows stronger…`;
  } else if (intent.kind === 'debuff') {
    if (intent.weak) { c.playerWeak += intent.weak; pushFx('player', `Weak ${intent.weak}`, 'gold'); }
    if (intent.vuln) { c.playerVuln += intent.vuln; pushFx('player', `Vuln ${intent.vuln}`, 'gold'); }
    G.log = `${enemy.name} hexes you!`;
  }
  if (enemy.vuln > 0) enemy.vuln -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  rollIntent(enemy);
}

function startPlayerTurn() {
  const c = G.combat;
  c.turn += 1;
  c.playerBlock = 0;
  c.energy = c.maxEnergy + c.energyPerTurn;
  drawCards(5);
  G.banner = `TURN ${c.turn}`;
  G.log = 'Your move. Spend Energy wisely — then End Turn.';
  sfx.turn();
}

/** Loot for winning the current combat. */
export function makeReward() {
  const c = G.combat;
  const pool = shuffle(rewardPool());
  const cards = [];
  for (const id of pool) {
    if (!cards.includes(id)) cards.push(id);
    if (cards.length === 3) break;
  }
  let gold = c.kind === 'boss' ? 120 : c.kind === 'elite' ? randInt(45, 65) : randInt(18, 34);
  gold = gainGold(gold);
  let relic = null;
  if (c.kind === 'elite' || c.kind === 'boss') {
    const owned = new Set(G.relics);
    const options = Object.keys(RELICS).filter((id) => !owned.has(id));
    if (options.length) relic = pick(options);
  }
  if (hasRelic('blood_vial')) heal(3);
  G.stats.battles += 1;
  if (c.kind === 'elite') G.stats.elites += 1;
  return { cards, gold, relic, kind: c.kind };
}
