// All DOM rendering. main.js installs the action handlers; this file only draws.
import { G } from './state.js';
import { cardView, RELICS } from './cards.js';
import { ENEMIES, PLAYER_ART } from './enemies.js';
import { NODE_META, nodeById, reachableNodes } from './map.js';
import { intentDamage } from './combat.js';
import { isMuted } from './audio.js';

let A = {};
export function setActions(actions) { A = actions; }

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, extraClass = '', price = null) {
  const c = cardView(inst.id, inst.upgraded);
  return `<div class="card ${c.type} ${c.rarity} ${extraClass}" data-card="${inst.id}">
    <div class="cost">${c.cost}</div>
    ${price != null ? `<div class="price">🪙 ${price}</div>` : ''}
    <div class="cname">${esc(c.name.replace(/\+$/, ''))}${c.upgraded ? '<span class="upgraded-mark">+</span>' : ''}</div>
    <div class="cart">${c.icon}</div>
    <div class="ctype">${c.type}${c.exhaust ? ' · exhaust' : ''}${c.retain ? ' · retain' : ''}</div>
    <div class="ctext">${c.text}</div>
    <div class="rarity">${c.rarity}</div>
  </div>`;
}

function topBar() {
  const pct = Math.max(0, (G.hp / G.maxHp) * 100);
  const relics = G.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].text)}">${RELICS[id].icon} ${esc(RELICS[id].name)}</span>`).join('');
  return `<div class="topbar">
    <span class="brand">🔥 ASHEN DECK</span>
    <span class="stat"><span class="ic">❤</span> ${G.hp}/${G.maxHp}
      <span class="hpbar"><i style="width:${pct}%"></i></span></span>
    <span class="stat"><span class="ic">🪙</span> ${G.gold}</span>
    <span class="stat">🗺 Floor ${G.stats.floors}/9</span>
    ${relics}
    <span class="spacer"></span>
    <button class="bar-btn" data-act="deck">🃏 Deck (${G.deck.length})</button>
    <button class="bar-btn" data-act="mute">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function titleScreen() {
  return `<div class="screen title-screen">
    <div class="game-sub">Descent of the Hollow King</div>
    <h1 class="game-title">ASHEN<br>DECK</h1>
    <p class="title-blurb">A roguelike deckbuilder. Climb the branching ash-map, read every
      enemy's <b>intent</b>, and spend your <b>Energy</b> on a hand of cards you built yourself.
      Rest, trade, loot — then face the Hollow King at the summit. Death is permanent; the deck is yours.</p>
    <button class="big-btn" data-act="start">⚔ &nbsp;BEGIN THE DESCENT</button>
    <p class="title-keys">Mouse: click cards &amp; enemies &nbsp;·&nbsp; <kbd>1</kbd>–<kbd>9</kbd> play card
      &nbsp;·&nbsp; <kbd>E</kbd> end turn &nbsp;·&nbsp; <kbd>M</kbd> map &nbsp;·&nbsp; <kbd>D</kbd> deck</p>
  </div>`;
}

function mapScreen() {
  const reach = new Set(reachableNodes());
  const nodes = G.map.rows.flat();
  const edges = G.map.edges.map(([from, to]) => {
    const a = nodeById(from), b = nodeById(to);
    const walked = G.map.visited.has(from) && G.map.visited.has(to);
    return `<line class="map-edge ${walked ? 'walked' : ''}" x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"/>`;
  }).join('');
  const nodeEls = nodes.map((n) => {
    const meta = NODE_META[n.type];
    const cls = ['map-node', n.type,
      G.map.visited.has(n.id) ? 'done' : '',
      G.map.here === n.id ? 'here' : '',
      reach.has(n.id) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${n.x}%;top:${n.y}%"
      ${reach.has(n.id) ? `data-act="travel" data-id="${n.id}"` : 'disabled'}
      title="${meta.label}">${meta.icon}<span class="node-label">${meta.label}</span></button>`;
  }).join('');
  const legend = Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('');
  return `<div class="screen">
    <div class="map-head"><h2>🗺 The Ashen Ascent</h2>
      <p>${G.map.here === null ? 'Choose your first room — every path ends at the Hollow King.' : 'Choose your next room. Glowing rooms are within reach.'}</p></div>
    <div class="map-wrap"><svg class="map-svg">${edges}</svg>${nodeEls}</div>
    <div class="map-legend">${legend}</div>
  </div>`;
}

function badges(e) {
  const out = [];
  if (e.block > 0) out.push(`<span class="badge block">🛡 ${e.block}</span>`);
  if (e.str) out.push(`<span class="badge str">💪 +${e.str}</span>`);
  if (e.vuln > 0) out.push(`<span class="badge vuln">◎ Vuln ${e.vuln}</span>`);
  if (e.weak > 0) out.push(`<span class="badge weak">⛓ Weak ${e.weak}</span>`);
  if (e.burn > 0) out.push(`<span class="badge burn">🔥 Burn ${e.burn}</span>`);
  return `<div class="badges">${out.join('') || '<span class="badge" style="visibility:hidden">·</span>'}</div>`;
}

function intentChip(e) {
  const it = e.intent;
  if (!it) return '<div class="intent">…</div>';
  if (it.kind === 'attack') {
    const hits = it.hits && it.hits > 1 ? ` ×${it.hits}` : '';
    return `<div class="intent"><span>⚔</span> ${intentDamage(e)}${hits}<span class="intent-word">attack</span></div>`;
  }
  if (it.kind === 'defend') return `<div class="intent defend"><span>🛡</span> ${it.block}<span class="intent-word">defend</span></div>`;
  if (it.kind === 'buff') return `<div class="intent buff"><span>💪</span> +${it.str}<span class="intent-word">buff</span></div>`;
  const what = it.weak ? `Weak ${it.weak}` : `Vuln ${it.vuln}`;
  return `<div class="intent debuff"><span>☠</span> ${what}<span class="intent-word">hex</span></div>`;
}

function fighterHp(hp, maxHp) {
  const pct = Math.max(0, (hp / maxHp) * 100);
  return `<div class="fhp"><div class="hpbar"><i style="width:${pct}%"></i></div>
    <div class="fhp-num">❤ ${hp} / ${maxHp}</div></div>`;
}

function combatScreen() {
  const c = G.combat;
  const armedCard = c.armed != null ? cardView(c.hand[c.armed].id, c.hand[c.armed].upgraded) : null;
  const targeting = armedCard && armedCard.target === 'enemy';

  const playerBadges = badges({
    block: c.playerBlock, str: c.playerStr, vuln: c.playerVuln, weak: c.playerWeak, burn: 0,
  });
  const player = `<div class="fighter player ${G.hitMark === 'player' ? 'hit' : ''}" data-fx="player">
    <div class="intent defend" style="visibility:hidden">·</div>
    <div class="art" style="width:190px;height:190px">${PLAYER_ART}</div>
    <div class="fname">The Ashen Knight</div>
    ${fighterHp(G.hp, G.maxHp)}${playerBadges}
  </div>`;

  const enemies = c.enemies.map((e, i) => {
    const size = e.id === 'hollow_king' ? 250 : c.enemies.length > 1 ? 185 : 215;
    const cls = ['fighter', 'enemy', e.hp <= 0 ? 'dead' : '',
      targeting && e.hp > 0 ? 'targetable' : '',
      c.selected === i && e.hp > 0 ? 'selected' : '',
      G.hitMark === i ? 'hit' : ''].join(' ');
    return `<div class="${cls}" data-fx="${i}" data-act="enemy" data-id="${i}">
      ${e.hp > 0 ? intentChip(e) : '<div class="intent">💀 slain</div>'}
      <div class="art" style="width:${size}px;height:${size}px">${ENEMIES[e.id].art}</div>
      <div class="fname">${esc(e.name)}</div>
      ${fighterHp(e.hp, e.maxHp)}${badges(e)}
    </div>`;
  }).join('');

  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((inst, i) => {
    const card = cardView(inst.id, inst.upgraded);
    const cls = [card.cost <= c.energy && !c.busy ? 'playable' : 'unplayable',
      c.armed === i ? 'armed' : ''].join(' ');
    const rot = (i - mid) * 3.5, lift = Math.abs(i - mid) * 7;
    return `<div data-act="card" data-id="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHtml(inst, cls)}</div>`;
  }).join('');

  const hint = c.over
    ? (c.won ? 'Victory!' : 'You have fallen…')
    : targeting ? `Choose a target for ${armedCard.name} — click an enemy (Esc to cancel).`
    : c.busy ? 'Enemies are acting on their intents…'
    : 'Click a glowing card to play it. Attack cards then ask for a target.';

  return `<div class="combat">
    ${G.banner ? `<div class="turn-banner">${esc(G.banner)}</div>` : ''}
    <div class="arena">${player}<div class="enemies">${enemies}</div></div>
    <div class="log-line">${esc(G.log)}</div>
    <div class="hand-zone">
      <div class="pile"><div class="pile-art">🂠</div><div class="pile-count">${c.drawPile.length}</div><div class="pile-label">Draw pile</div></div>
      <div class="energy-orb"><div class="e-num">${c.energy}/${c.maxEnergy}</div><div class="e-word">ENERGY</div></div>
      <div class="hand">${hand || '<p style="color:var(--muted);font-size:20px">Hand empty — End Turn to draw.</p>'}</div>
      <div class="pile discard"><div class="pile-art">♻</div><div class="pile-count">${c.discard.length}</div><div class="pile-label">Discard</div></div>
      <div class="end-turn">
        <button class="end-btn" data-act="endturn" ${c.busy || c.over ? 'disabled' : ''}>END TURN ⏭</button>
        <div class="hint-line">Turn ${c.turn} · Exhausted ${c.exhausted.length}</div>
      </div>
    </div>
    <div class="hint-line" style="padding-bottom:10px">${esc(hint)}</div>
  </div>`;
}

function rewardScreen() {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    `<div data-act="reward-card" data-id="${i}">${cardHtml({ id, upgraded: false }, 'static')}</div>`).join('');
  const relic = r.relic
    ? `<div class="loot-line">${RELICS[r.relic].icon} Relic claimed: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</div>` : '';
  return `<div class="screen center-screen">
    <h2>${r.kind === 'boss' ? '👑 THE KING IS DEAD' : r.kind === 'elite' ? '💀 ELITE SLAIN' : '⚔ VICTORY'}</h2>
    <div class="loot-line">🪙 +${r.gold} gold looted</div>
    ${relic}
    <p class="sub">Add one card to your deck (${G.deck.length} cards), or skip to keep it lean:</p>
    <div class="choice-row">${cards}</div>
    <button class="ghost-btn" data-act="reward-skip">Skip — take no card</button>
  </div>`;
}

function shopScreen() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="shop-item">${cardHtml({ id: item.id }, 'soldout', item.price)}<span class="sub">SOLD</span></div>`
    : `<div class="shop-item" data-act="buy-card" data-id="${i}">${cardHtml({ id: item.id }, 'static', item.price)}</div>`).join('');
  const relics = s.relics.map((item, i) => {
    const r = RELICS[item.id];
    return `<div class="relic-offer ${item.sold ? 'soldout' : ''}" ${item.sold ? '' : `data-act="buy-relic" data-id="${i}"`}>
      <div class="ric">${r.icon}</div><div class="rname">${esc(r.name)}</div>
      <div class="rtext">${esc(r.text)}</div>
      <div class="loot-line">${item.sold ? 'SOLD' : '🪙 ' + item.price}</div></div>`;
  }).join('');
  return `<div class="screen center-screen" style="justify-content:flex-start;padding-top:26px">
    <h2>🪙 The Ember Merchant</h2>
    <p class="sub">"Fine cards, warm relics. Your gold: <b style="color:var(--gold)">🪙 ${G.gold}</b>"</p>
    <div class="shop-grid">${cards}${relics}</div>
    <div style="display:flex;gap:16px">
      <button class="ghost-btn" data-act="remove-card" ${s.removed || G.gold < s.removePrice ? 'disabled style="opacity:.45"' : ''}>
        ✂ Remove a card from deck (🪙 ${s.removePrice})</button>
      <button class="big-btn" data-act="leave" style="font-size:20px;padding:11px 34px">Leave shop →</button>
    </div>
    <p class="sub">${esc(G.log)}</p>
  </div>`;
}

function restScreen() {
  const healAmt = Math.round(G.maxHp * 0.3);
  return `<div class="screen center-screen">
    <h2>🔥 Rest Site</h2>
    <p class="sub">A quiet fire in the ash. ❤ ${G.hp}/${G.maxHp} — choose one:</p>
    <div class="rest-options">
      <div class="rest-card" data-act="rest-heal"><div class="ric">🛌</div>
        <h3>Rest</h3><p>Heal <b>${healAmt} HP</b> (30% of max) and dream of a world unburned.</p></div>
      <div class="rest-card" data-act="rest-upgrade"><div class="ric">🔨</div>
        <h3>Forge</h3><p>Upgrade one card in your deck permanently (+damage, +block, +draw…).</p></div>
    </div>
  </div>`;
}

function treasureScreen() {
  const t = G.treasure;
  return `<div class="screen center-screen">
    <h2>🎁 Ashen Cache</h2>
    <div style="font-size:110px">🧰</div>
    <p class="sub">Inside: <b style="color:var(--gold)">🪙 ${t.gold} gold</b>${t.relic ? ` and the ${RELICS[t.relic].icon} <b style="color:var(--gold)">${esc(RELICS[t.relic].name)}</b> (${esc(RELICS[t.relic].text)})` : ''}.</p>
    <button class="big-btn" data-act="leave">Take it all →</button>
  </div>`;
}

function deckScreen() {
  const picking = G.deckPick; // 'upgrade' | 'remove' | null
  const cards = G.deck.map((inst, i) =>
    `<div data-act="deck-card" data-id="${i}">${cardHtml(inst, 'static')}</div>`).join('');
  const title = picking === 'upgrade' ? '🔨 Choose a card to upgrade'
    : picking === 'remove' ? '✂ Choose a card to remove forever'
    : `🃏 Your Deck (${G.deck.length} cards)`;
  return `<div class="screen" style="padding:18px">
    <h2 style="font-size:36px;text-align:center;color:#ffe9c4">${title}</h2>
    <div class="deck-grid">${cards}</div>
    <div style="text-align:center;padding:10px">
      <button class="ghost-btn" data-act="deck-close">${picking ? 'Cancel' : '← Back'}</button></div>
  </div>`;
}

function endScreen(victory) {
  const s = G.stats;
  return `<div class="screen center-screen">
    <div style="font-size:96px">${victory ? '👑' : '💀'}</div>
    <h2>${victory ? 'THE HOLLOW KING FALLS' : 'THE ASH CLAIMS YOU'}</h2>
    <p class="sub">${victory
      ? 'Dawn breaks over a kingdom of embers. Your deck becomes legend.'
      : 'Your cards scatter on the wind. The King keeps his throne — this time.'}</p>
    <div class="summary">
      <span><b>${s.floors}</b>floors climbed</span>
      <span><b>${s.battles}</b>battles won</span>
      <span><b>${s.elites}</b>elites slain</span>
      <span><b>${G.deck.length}</b>cards in deck</span>
      <span><b>${s.cardsPlayed}</b>cards played</span>
      <span><b>${s.damageDealt}</b>damage dealt</span>
      <span><b>🪙 ${s.goldEarned}</b>gold earned</span>
    </div>
    <button class="big-btn" data-act="start">🔥 &nbsp;NEW RUN</button>
  </div>`;
}

export function render() {
  const app = document.getElementById('app');
  let body = '';
  if (G.screen === 'title') body = titleScreen();
  else if (G.screen === 'map') body = topBar() + mapScreen();
  else if (G.screen === 'combat') body = topBar() + combatScreen();
  else if (G.screen === 'reward') body = topBar() + rewardScreen();
  else if (G.screen === 'shop') body = topBar() + shopScreen();
  else if (G.screen === 'rest') body = topBar() + restScreen();
  else if (G.screen === 'treasure') body = topBar() + treasureScreen();
  else if (G.screen === 'deck') body = topBar() + deckScreen();
  else if (G.screen === 'victory') body = topBar() + endScreen(true);
  else if (G.screen === 'over') body = topBar() + endScreen(false);
  app.innerHTML = body;

  // Floating combat numbers, positioned over whoever they belong to.
  const fxLayer = document.getElementById('fx');
  if (G.fx && G.fx.length) {
    const events = G.fx.splice(0);
    requestAnimationFrame(() => {
      for (const ev of events) {
        const el = document.querySelector(`[data-fx="${ev.target}"] .art`) ||
                   document.querySelector(`[data-fx="${ev.target}"]`);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const span = document.createElement('div');
        span.className = 'floater ' + ev.cls;
        span.textContent = ev.text;
        span.style.left = (r.left + r.width / 2 + (Math.random() * 50 - 25)) + 'px';
        span.style.top = (r.top + r.height * 0.32) + 'px';
        fxLayer.appendChild(span);
        setTimeout(() => span.remove(), 1100);
      }
    });
  }
  if (G.hitMark != null) {
    const mark = G.hitMark;
    setTimeout(() => { if (G.hitMark === mark) G.hitMark = null; }, 360);
  }
  if (G.banner) {
    const banner = G.banner;
    setTimeout(() => { if (G.banner === banner) { G.banner = ''; render(); } }, 1150);
  }
}
