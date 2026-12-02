# make-fun-word-game-20261203
[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ktktkte/make-fun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ktktkte/make-fun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## WORD WEAVE — key-letter word-path game

A 5×5 grid of letters. Click or tap neighbouring letters (including diagonals, each letter once per word) to spell a word of 3 or more letters, then press Submit or Enter to bank it.

The twist: every round has a **KEY LETTER** — every submitted word must contain it, or it is rejected. One letter each round is **GOLDEN** and worth double points. Chain valid words to grow a **COMBO** multiplier (x1, x2, x3…); a bad word resets it to x1. Three rounds, 90 seconds each, new grid and new key letter every round.

Scoring: 1 point per letter, +1 per letter beyond 3, golden letters double, then the whole word times the combo. No network, no external assets — everything is drawn with CSS and DOM.

## Run it

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000/
```

Or with Node:

```sh
node --run serve 2>/dev/null || npx --yes serve game
```

Controls: mouse click / tap letters to select (click the last letter again to undo), **Submit** button or **Enter** to bank a word, **Clear** or **Esc** to clear the selection. Typing a letter that is adjacent and unused also selects it.

## Files

- `game/index.html` — page, loads the game
- `game/style.css` — warm paper-and-ink styling
- `game/src/config.js` — constants (grid size, round time, scoring, colours)
- `game/src/words.js` — the word list (685 common English words, 3–8 letters)
- `game/src/grid.js` — grid generation (seeded from list words, weighted fill, key + golden pick)
- `game/src/game.js` — game state machine (rounds, timer, score, combo, validation)
- `game/src/render.js` — DOM rendering of grid, HUD, feedback, screens
- `game/src/main.js` — wiring and event handlers
- `game/src/shots.js` — screenshot helper only (drives the real UI into shot states)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output dir and writes `dossier.json`

<sub>Entered on [make.fun](https://make.fun/?ref=md2m7pb0&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
