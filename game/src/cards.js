// Card catalogue for Ashen Deck. Effects are plain data; combat.js interprets them.
// dmg/hits: damage per hit and hit count. burn/vuln/weak: stacks applied to target(s).
// str: permanent Strength for this combat. exhaust: card leaves the combat after use.

export const CARDS = {
  // ---- starter deck ----
  ember_strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', icon: '⚔', target: 'enemy',
    text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, upText: 'Deal <b>9</b> damage.', up: { dmg: 9 } },
  ash_guard: { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🛡', target: 'self',
    text: 'Gain <b>5</b> Block.', fx: { block: 5 }, upText: 'Gain <b>8</b> Block.', up: { block: 8 } },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', icon: '✦', target: 'self',
    text: 'Draw <b>1</b> card. Gain <b>1</b> Energy.', fx: { draw: 1, energy: 1 }, exhaust: true,
    upText: 'Draw <b>2</b> cards. Gain <b>1</b> Energy.', up: { draw: 2, energy: 1 } },

  // ---- common ----
  cinder_slash: { name: 'Cinder Slash', cost: 1, type: 'attack', rarity: 'common', icon: '🗡', target: 'enemy',
    text: 'Deal <b>8</b> damage. Apply <b>2</b> Burn.', fx: { dmg: 8, burn: 2 },
    upText: 'Deal <b>11</b> damage. Apply <b>3</b> Burn.', up: { dmg: 11, burn: 3 } },
  twin_fangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', icon: '⚔', target: 'enemy',
    text: 'Deal <b>4</b> damage <b>twice</b>.', fx: { dmg: 4, hits: 2 },
    upText: 'Deal <b>6</b> damage <b>twice</b>.', up: { dmg: 6, hits: 2 } },
  soot_wall: { name: 'Soot Wall', cost: 1, type: 'skill', rarity: 'common', icon: '🧱', target: 'self',
    text: 'Gain <b>8</b> Block.', fx: { block: 8 }, upText: 'Gain <b>12</b> Block.', up: { block: 12 } },
  smolder: { name: 'Smolder', cost: 1, type: 'skill', rarity: 'common', icon: '🔥', target: 'enemy',
    text: 'Apply <b>5</b> Burn.', fx: { burn: 5 }, upText: 'Apply <b>8</b> Burn.', up: { burn: 8 } },
  expose: { name: 'Expose Weakness', cost: 1, type: 'skill', rarity: 'common', icon: '◎', target: 'enemy',
    text: 'Apply <b>2</b> Vulnerable. Draw <b>1</b>.', fx: { vuln: 2, draw: 1 },
    upText: 'Apply <b>3</b> Vulnerable. Draw <b>1</b>.', up: { vuln: 3, draw: 1 } },
  quenched_blade: { name: 'Quenched Blade', cost: 1, type: 'attack', rarity: 'common', icon: '💧', target: 'enemy',
    text: 'Deal <b>7</b> damage. Gain <b>4</b> Block.', fx: { dmg: 7, block: 4 },
    upText: 'Deal <b>10</b> damage. Gain <b>6</b> Block.', up: { dmg: 10, block: 6 } },
  quick_hands: { name: 'Quick Hands', cost: 0, type: 'skill', rarity: 'common', icon: '🃏', target: 'self',
    text: 'Draw <b>2</b> cards.', fx: { draw: 2 }, exhaust: true,
    upText: 'Draw <b>3</b> cards.', up: { draw: 3 } },
  ash_step: { name: 'Ash Step', cost: 0, type: 'skill', rarity: 'common', icon: '💨', target: 'self',
    text: 'Gain <b>4</b> Block. Draw <b>1</b>.', fx: { block: 4, draw: 1 },
    upText: 'Gain <b>7</b> Block. Draw <b>1</b>.', up: { block: 7, draw: 1 } },
  heavy_swing: { name: 'Heavy Swing', cost: 2, type: 'attack', rarity: 'common', icon: '🪓', target: 'enemy',
    text: 'Deal <b>14</b> damage.', fx: { dmg: 14 }, upText: 'Deal <b>19</b> damage.', up: { dmg: 19 } },
  hobble: { name: 'Hobble', cost: 1, type: 'skill', rarity: 'common', icon: '⛓', target: 'all',
    text: 'Apply <b>2</b> Weak to ALL enemies.', fx: { weak: 2 },
    upText: 'Apply <b>3</b> Weak to ALL enemies.', up: { weak: 3 } },

  // ---- uncommon ----
  firestorm: { name: 'Firestorm', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌪', target: 'all',
    text: 'Deal <b>9</b> damage to ALL enemies. Apply <b>2</b> Burn.', fx: { dmg: 9, burn: 2 },
    upText: 'Deal <b>13</b> damage to ALL enemies. Apply <b>3</b> Burn.', up: { dmg: 13, burn: 3 } },
  battle_trance: { name: 'Battle Trance', cost: 1, type: 'power', rarity: 'uncommon', icon: '👁', target: 'self',
    text: 'Gain <b>2</b> Strength.', fx: { str: 2 }, upText: 'Gain <b>3</b> Strength.', up: { str: 3 } },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🍃', target: 'self',
    text: 'Heal <b>6</b> HP. Draw <b>1</b>.', fx: { heal: 6, draw: 1 }, exhaust: true,
    upText: 'Heal <b>10</b> HP. Draw <b>1</b>.', up: { heal: 10, draw: 1 } },
  riposte: { name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🤺', target: 'enemy',
    text: 'Deal <b>5</b> damage. Gain Block equal to damage dealt.', fx: { dmg: 5, blockFromDmg: true },
    upText: 'Deal <b>8</b> damage. Gain Block equal to damage dealt.', up: { dmg: 8, blockFromDmg: true } },
  ember_heart: { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: '❤', target: 'self',
    text: 'At the start of your turn, gain <b>1</b> Energy.', fx: { energyPerTurn: 1 },
    upText: 'At the start of your turn, gain <b>1</b> Energy. Draw <b>1</b> now.', up: { energyPerTurn: 1, draw: 1 } },
  piercing_gaze: { name: 'Piercing Gaze', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🎯', target: 'enemy',
    text: 'Apply <b>2</b> Vulnerable and <b>2</b> Weak.', fx: { vuln: 2, weak: 2 }, exhaust: true,
    upText: 'Apply <b>3</b> Vulnerable and <b>3</b> Weak.', up: { vuln: 3, weak: 3 } },
  iron_stance: { name: 'Iron Stance', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🏰', target: 'self',
    text: 'Gain <b>14</b> Block. Retain.', fx: { block: 14 }, retain: true,
    upText: 'Gain <b>20</b> Block. Retain.', up: { block: 20 } },
  flame_dance: { name: 'Flame Dance', cost: 1, type: 'attack', rarity: 'uncommon', icon: '💃', target: 'enemy',
    text: 'Deal <b>3</b> damage <b>3</b> times.', fx: { dmg: 3, hits: 3 },
    upText: 'Deal <b>4</b> damage <b>3</b> times.', up: { dmg: 4, hits: 3 } },
  stoke: { name: 'Stoke the Flames', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🪵', target: 'self',
    text: 'Gain <b>2</b> Energy. Take <b>3</b> damage.', fx: { energy: 2, selfDmg: 3 }, exhaust: true,
    upText: 'Gain <b>2</b> Energy. Take <b>1</b> damage.', up: { energy: 2, selfDmg: 1 } },

  // ---- rare ----
  hollow_kings_wrath: { name: "Hollow King's Wrath", cost: 3, type: 'attack', rarity: 'rare', icon: '👑', target: 'enemy',
    text: 'Deal <b>26</b> damage. Apply <b>3</b> Vulnerable.', fx: { dmg: 26, vuln: 3 },
    upText: 'Deal <b>34</b> damage. Apply <b>4</b> Vulnerable.', up: { dmg: 34, vuln: 4 } },
  phoenix_rebirth: { name: 'Phoenix Rebirth', cost: 2, type: 'skill', rarity: 'rare', icon: '🦅', target: 'self',
    text: 'Heal <b>14</b> HP. Gain <b>10</b> Block.', fx: { heal: 14, block: 10 }, exhaust: true,
    upText: 'Heal <b>20</b> HP. Gain <b>14</b> Block.', up: { heal: 20, block: 14 } },
  inferno: { name: 'Inferno', cost: 3, type: 'attack', rarity: 'rare', icon: '☄', target: 'all',
    text: 'Deal <b>16</b> damage to ALL enemies. Apply <b>4</b> Burn.', fx: { dmg: 16, burn: 4 },
    upText: 'Deal <b>22</b> damage to ALL enemies. Apply <b>6</b> Burn.', up: { dmg: 22, burn: 6 } },
  avatar_of_ash: { name: 'Avatar of Ash', cost: 2, type: 'power', rarity: 'rare', icon: '🔱', target: 'self',
    text: 'Gain <b>3</b> Strength. Draw <b>2</b>.', fx: { str: 3, draw: 2 },
    upText: 'Gain <b>4</b> Strength. Draw <b>2</b>.', up: { str: 4, draw: 2 } },
  time_ember: { name: 'Time Ember', cost: 1, type: 'skill', rarity: 'rare', icon: '⏳', target: 'self',
    text: 'Draw <b>3</b> cards. Gain <b>1</b> Energy.', fx: { draw: 3, energy: 1 }, exhaust: true,
    upText: 'Draw <b>4</b> cards. Gain <b>2</b> Energy.', up: { draw: 4, energy: 2 } },
};

export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
  'kindle', 'cinder_slash',
];

export const RELICS = {
  ember_charm: { name: 'Ember Charm', icon: '🔶', text: 'Start each combat with 1 extra Energy.', price: 150 },
  iron_heart: { name: 'Iron Heart', icon: '🖤', text: '+12 Max HP. Heal 12 now.', price: 130 },
  war_banner: { name: 'War Banner', icon: '🚩', text: 'Start each combat with 1 Strength.', price: 160 },
  stone_skin: { name: 'Stone Skin', icon: '🪨', text: 'Start each combat with 8 Block.', price: 120 },
  lucky_coin: { name: 'Lucky Coin', icon: '🪙', text: 'Gain 25% more gold from battles.', price: 110 },
  blood_vial: { name: 'Blood Vial', icon: '🧪', text: 'Heal 3 HP after each battle.', price: 140 },
  scholars_lens: { name: "Scholar's Lens", icon: '🔍', text: 'Draw 1 extra card on turn 1.', price: 150 },
  thorn_mail: { name: 'Thorn Mail', icon: '🌵', text: 'Attackers take 3 damage back.', price: 145 },
};

/** Merged view of a card definition at a given upgrade level. */
export function cardView(id, upgraded) {
  const def = CARDS[id];
  if (!def) throw new Error('unknown card ' + id);
  return {
    id, name: def.name + (upgraded ? '+' : ''), cost: def.cost, type: def.type,
    rarity: def.rarity, icon: def.icon, target: def.target,
    text: upgraded ? def.upText : def.text,
    fx: upgraded ? { ...def.fx, ...def.up } : def.fx,
    exhaust: !!def.exhaust, retain: !!def.retain, upgraded: !!upgraded,
  };
}

/** Card ids a reward/shop may offer, weighted by rarity. */
export function rewardPool() {
  const pool = [];
  for (const [id, def] of Object.entries(CARDS)) {
    if (def.rarity === 'starter') continue;
    const copies = def.rarity === 'common' ? 5 : def.rarity === 'uncommon' ? 3 : 1;
    for (let i = 0; i < copies; i++) pool.push(id);
  }
  return pool;
}

export function cardPrice(id) {
  const r = CARDS[id].rarity;
  return r === 'rare' ? 165 : r === 'uncommon' ? 95 : 55;
}
