# Ashen Deck — Descent of the Hollow King

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hanhk112023-jpg/roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hanhk112023-jpg/roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder built for the [make.fun](https://make.fun) bounty
"Make the best roguelike deckbuilder game".

Climb a branching ash-map of battles, elites, rest sites, a merchant and treasure
caches. In combat, every enemy telegraphs its **intent** (attack, defend, buff, hex);
you answer with a hand of cards, 3 **Energy** per turn, and draw/discard piles you
built yourself through card rewards. Twenty-six original cards (damage, multi-hit,
Block, Burn, Vulnerable, Weak, Strength, draw, Energy, healing, Exhaust, Retain),
eight relics, seven enemy types plus elites — and the Hollow King waiting at the
summit to end your run, one way or the other.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Mouse: click cards, then click a target enemy. Keyboard: `1`–`9` play a card,
`E`/`Space` end turn, `D` view deck, `Esc` cancel targeting.
`?seed=N` makes a run reproducible; `?screen=combat|map|reward|boss` stages a
mid-run scene (used for the screenshots).

## Layout

- `game/index.html`, `game/style.css` — page shell and ember-dark theme
- `game/src/cards.js` — 26-card catalogue, starter deck, relics
- `game/src/enemies.js` — enemy stats, intent patterns, original SVG portraits
- `game/src/state.js` — run state and seeded RNG
- `game/src/map.js` — branching descent map generation
- `game/src/combat.js` — turns, energy, piles, intents, status effects, rewards
- `game/src/render.js` — all DOM screens (title, map, combat, reward, shop, rest…)
- `game/src/audio.js` — WebAudio synth sound effects (no audio files)
- `game/src/main.js` — wiring: input, nodes, shop, rests, staged scenes
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `screenshots/` — 4 real renders; the first is the cover

MIT licensed. No network requests, no build step, no external assets.
