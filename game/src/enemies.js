// Enemy catalogue: stats, intent patterns and original SVG portraits.
// Intent kinds: attack {dmg,hits}, defend {block}, buff {str}, debuff {weak|vuln on player}.

function svg(inner) {
  return `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

export const ENEMIES = {
  cinder_imp: {
    name: 'Cinder Imp', hp: [24, 30], tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 9 },
    ],
    art: svg(`<ellipse cx="100" cy="178" rx="52" ry="10" fill="#000" opacity=".45"/>
      <path d="M100 30 C140 30 158 78 150 122 C144 158 128 176 100 176 C72 176 56 158 50 122 C42 78 60 30 100 30Z" fill="#b33a1e"/>
      <path d="M62 44 L40 12 L78 30Z" fill="#7a2410"/><path d="M138 44 L160 12 L122 30Z" fill="#7a2410"/>
      <circle cx="78" cy="92" r="11" fill="#ffd28a"/><circle cx="122" cy="92" r="11" fill="#ffd28a"/>
      <circle cx="78" cy="94" r="5" fill="#2b0d05"/><circle cx="122" cy="94" r="5" fill="#2b0d05"/>
      <path d="M72 132 Q100 152 128 132 L120 146 L108 136 L100 148 L92 136 L80 146Z" fill="#fff3d6"/>
      <path d="M52 128 Q24 140 30 162 Q48 158 58 146Z" fill="#8f2c14"/><path d="M148 128 Q176 140 170 162 Q152 158 142 146Z" fill="#8f2c14"/>
      <path d="M100 30 Q92 8 108 2 Q112 20 104 34Z" fill="#ff9a3d"/>`),
  },
  ash_skeleton: {
    name: 'Ash Skeleton', hp: [30, 38], tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 8 }, { kind: 'defend', block: 9 },
      { kind: 'attack', dmg: 11 }, { kind: 'debuff', weak: 1 },
    ],
    art: svg(`<ellipse cx="100" cy="182" rx="46" ry="9" fill="#000" opacity=".45"/>
      <path d="M58 74 Q58 26 100 26 Q142 26 142 74 Q142 104 126 112 L126 132 L74 132 L74 112 Q58 104 58 74Z" fill="#e8ddc4"/>
      <circle cx="80" cy="80" r="13" fill="#1c1410"/><circle cx="120" cy="80" r="13" fill="#1c1410"/>
      <circle cx="80" cy="80" r="4" fill="#ff7a2f"/><circle cx="120" cy="80" r="4" fill="#ff7a2f"/>
      <path d="M100 92 L92 108 L108 108Z" fill="#1c1410"/>
      <path d="M82 118 L82 132 M94 118 L94 132 M106 118 L106 132 M118 118 L118 132" stroke="#8a7a5c" stroke-width="3"/>
      <path d="M70 146 Q100 138 130 146 M66 162 Q100 154 134 162" stroke="#d8c9a4" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M138 120 L172 74 L182 82 L152 132Z" fill="#b8c4cc"/><rect x="132" y="126" width="24" height="7" rx="3" transform="rotate(-52 144 130)" fill="#7a5230"/>`),
  },
  soot_cultist: {
    name: 'Soot Cultist', hp: [34, 42], tier: 'normal',
    moves: [
      { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 6, hits: 2 },
      { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 13 },
    ],
    art: svg(`<ellipse cx="100" cy="182" rx="50" ry="9" fill="#000" opacity=".45"/>
      <path d="M100 18 C136 18 148 60 144 104 L156 182 L44 182 L56 104 C52 60 64 18 100 18Z" fill="#3a2a4a"/>
      <path d="M100 34 C124 34 132 62 128 92 C124 116 114 128 100 128 C86 128 76 116 72 92 C68 62 76 34 100 34Z" fill="#17101f"/>
      <circle cx="86" cy="84" r="6" fill="#c9a0ff"/><circle cx="114" cy="84" r="6" fill="#c9a0ff"/>
      <path d="M88 112 Q100 120 112 112" stroke="#c9a0ff" stroke-width="3" fill="none"/>
      <path d="M100 138 L112 160 L88 160Z" fill="#ff9a3d"/><circle cx="100" cy="168" r="7" fill="#ffd28a"/>
      <path d="M56 120 Q30 132 34 156 L58 146Z" fill="#2c1f3a"/><path d="M144 120 Q170 132 166 156 L142 146Z" fill="#2c1f3a"/>`),
  },
  ember_spider: {
    name: 'Ember Spider', hp: [26, 34], tier: 'normal',
    moves: [
      { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 6, hits: 3 },
      { kind: 'attack', dmg: 10 }, { kind: 'defend', block: 7 },
    ],
    art: svg(`<ellipse cx="100" cy="180" rx="64" ry="9" fill="#000" opacity=".45"/>
      <g stroke="#4a2010" stroke-width="9" fill="none" stroke-linecap="round">
      <path d="M66 110 L26 84 L14 122"/><path d="M64 132 L22 128 L10 162"/>
      <path d="M134 110 L174 84 L186 122"/><path d="M136 132 L178 128 L190 162"/></g>
      <ellipse cx="100" cy="128" rx="46" ry="42" fill="#6e2f14"/>
      <ellipse cx="100" cy="86" rx="30" ry="26" fill="#8f3d18"/>
      <path d="M78 128 Q100 112 122 128 Q100 146 78 128Z" fill="#ff9a3d" opacity=".85"/>
      <circle cx="88" cy="82" r="6" fill="#ffd28a"/><circle cx="112" cy="82" r="6" fill="#ffd28a"/>
      <circle cx="100" cy="72" r="5" fill="#ffd28a"/>
      <path d="M86 100 L92 116 L98 102 M114 100 L108 116 L102 102" fill="#fff3d6"/>`),
  },
  slag_golem: {
    name: 'Slag Golem', hp: [52, 62], tier: 'normal',
    moves: [
      { kind: 'attack', dmg: 13 }, { kind: 'defend', block: 14 },
      { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'buff', str: 2 },
    ],
    art: svg(`<ellipse cx="100" cy="184" rx="58" ry="9" fill="#000" opacity=".45"/>
      <path d="M52 70 L84 44 L128 48 L152 78 L146 150 L118 178 L76 176 L48 142Z" fill="#4c4238"/>
      <path d="M52 70 L84 44 L96 92 L60 118Z" fill="#5d5044"/><path d="M128 48 L152 78 L118 104 L96 92Z" fill="#3e352c"/>
      <path d="M76 176 L88 128 L118 104 L146 150 L118 178Z" fill="#55483a"/>
      <path d="M84 92 L104 108 L96 132 L118 150" stroke="#ff7a2f" stroke-width="5" fill="none"/>
      <circle cx="86" cy="76" r="7" fill="#ffb347"/><circle cx="118" cy="76" r="7" fill="#ffb347"/>
      <path d="M44 96 L16 128 L34 150 L54 124Z" fill="#453a30"/><path d="M156 96 L184 128 L166 150 L146 124Z" fill="#453a30"/>
      <path d="M88 44 L100 18 L114 44Z" fill="#6e5c48"/>`),
  },
  hollow_wraith: {
    name: 'Hollow Wraith', hp: [40, 48], tier: 'normal',
    moves: [
      { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 12 },
      { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'defend', block: 10 },
    ],
    art: svg(`<ellipse cx="100" cy="184" rx="44" ry="8" fill="#000" opacity=".4"/>
      <path d="M100 16 C140 16 154 58 148 108 L158 178 L132 158 L116 182 L100 160 L84 182 L68 158 L42 178 L52 108 C46 58 60 16 100 16Z" fill="#274b52" opacity=".94"/>
      <path d="M100 34 C126 34 136 62 132 92 C128 116 116 128 100 128 C84 128 72 116 68 92 C64 62 74 34 100 34Z" fill="#0d2229"/>
      <ellipse cx="85" cy="84" rx="7" ry="12" fill="#9fe8dc"/><ellipse cx="115" cy="84" rx="7" ry="12" fill="#9fe8dc"/>
      <ellipse cx="100" cy="112" rx="8" ry="13" fill="#0d2229" stroke="#9fe8dc" stroke-width="2"/>
      <path d="M54 118 Q24 128 22 152 Q44 148 58 136Z" fill="#1d3a40"/><path d="M146 118 Q176 128 178 152 Q156 148 142 136Z" fill="#1d3a40"/>`),
  },
  pyre_knight: {
    name: 'Pyre Knight', hp: [78, 88], tier: 'elite',
    moves: [
      { kind: 'attack', dmg: 10, hits: 2 }, { kind: 'defend', block: 16 },
      { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 20 },
    ],
    art: svg(`<ellipse cx="100" cy="184" rx="52" ry="9" fill="#000" opacity=".5"/>
      <path d="M100 8 Q118 34 112 58 L88 58 Q82 34 100 8Z" fill="#ff7a2f"/>
      <path d="M70 56 L130 56 L136 108 L64 108Z" fill="#5a4a3a"/>
      <rect x="76" y="76" width="48" height="9" rx="4" fill="#17100a"/>
      <circle cx="90" cy="80" r="4" fill="#ffb347"/><circle cx="110" cy="80" r="4" fill="#ffb347"/>
      <path d="M58 112 L142 112 L150 182 L50 182Z" fill="#6e2f14"/>
      <path d="M100 120 L114 148 L86 148Z" fill="#ffb347"/>
      <path d="M142 112 L176 60 L188 68 L156 126Z" fill="#cfd8de"/>
      <path d="M58 116 L26 128 L34 168 L58 156Z" fill="#4c3a28"/><path d="M34 132 L52 140 L50 158 L36 150Z" fill="#ff9a3d"/>`),
  },
  hollow_king: {
    name: 'The Hollow King', hp: [150, 150], tier: 'boss',
    moves: [
      { kind: 'attack', dmg: 14, hits: 2 }, { kind: 'debuff', weak: 2 },
      { kind: 'attack', dmg: 24 }, { kind: 'defend', block: 20 },
      { kind: 'buff', str: 4 }, { kind: 'attack', dmg: 9, hits: 3 },
    ],
    art: svg(`<ellipse cx="100" cy="186" rx="60" ry="9" fill="#000" opacity=".55"/>
      <path d="M58 52 L66 14 L86 40 L100 8 L114 40 L134 14 L142 52Z" fill="#f5c542"/>
      <circle cx="100" cy="34" r="7" fill="#e5484d"/>
      <path d="M62 56 Q62 118 100 126 Q138 118 138 56 L124 48 L76 48Z" fill="#e8ddc4"/>
      <circle cx="82" cy="84" r="11" fill="#140d08"/><circle cx="118" cy="84" r="11" fill="#140d08"/>
      <circle cx="82" cy="84" r="4" fill="#ff5a4d"/><circle cx="118" cy="84" r="4" fill="#ff5a4d"/>
      <path d="M84 112 L84 124 M96 114 L96 126 M108 114 L108 126 M118 112 L118 124" stroke="#8a7a5c" stroke-width="3"/>
      <path d="M44 132 Q100 112 156 132 L168 186 L32 186Z" fill="#33194f"/>
      <path d="M100 130 L120 162 L80 162Z" fill="#9b7ede"/>
      <path d="M150 120 L182 52 L192 58 L162 132Z" fill="#cfd8de"/><circle cx="184" cy="48" r="9" fill="#9b7ede"/>`),
  },
};

export const PLAYER_ART = svg(`<ellipse cx="100" cy="184" rx="48" ry="9" fill="#000" opacity=".5"/>
  <path d="M100 22 C128 22 140 48 136 76 L64 76 C60 48 72 22 100 22Z" fill="#7a4a22"/>
  <path d="M72 60 Q100 44 128 60 L126 96 Q100 110 74 96Z" fill="#f0c8a0"/>
  <circle cx="87" cy="76" r="5" fill="#2b1c10"/><circle cx="113" cy="76" r="5" fill="#2b1c10"/>
  <path d="M90 92 Q100 98 110 92" stroke="#8a4a2a" stroke-width="3" fill="none"/>
  <path d="M62 104 L138 104 L148 184 L52 184Z" fill="#8f3d18"/>
  <path d="M62 104 L100 104 L100 184 L52 184Z" fill="#a34a1e"/>
  <path d="M100 118 L114 144 L86 144Z" fill="#ffb347"/>
  <path d="M140 108 L176 58 L186 66 L152 122Z" fill="#dfe8ee"/>
  <rect x="132" y="116" width="26" height="8" rx="3" transform="rotate(-54 145 120)" fill="#7a5230"/>
  <path d="M60 110 L30 124 L38 164 L60 152Z" fill="#5e3a1a"/><path d="M38 130 L54 138 L52 156 L40 148Z" fill="#ff9a3d"/>`);

/** Encounter table by depth: returns list of enemy ids for a node. */
export function encounterFor(kind, row, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['hollow_king'];
  if (kind === 'elite') return [pick(['pyre_knight', 'slag_golem', 'hollow_wraith'])];
  if (row <= 1) return [pick(['cinder_imp', 'ash_skeleton', 'ember_spider'])];
  if (row <= 3) return rng() < 0.5
    ? [pick(['soot_cultist', 'hollow_wraith', 'slag_golem'])]
    : [pick(['cinder_imp', 'ember_spider']), pick(['ash_skeleton', 'cinder_imp'])];
  return rng() < 0.45
    ? [pick(['slag_golem', 'hollow_wraith', 'soot_cultist'])]
    : [pick(['ember_spider', 'soot_cultist']), pick(['ash_skeleton', 'hollow_wraith'])];
}
