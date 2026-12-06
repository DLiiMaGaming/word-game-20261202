# SWAPLADDER

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DLiiMaGaming/word-game-20261202/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DLiiMaGaming/word-game-20261202/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SWAPLADDER** is an original word game: turn one word into another by swapping
neighbouring letters — and get paid for the detour.

## The twist

Every round gives you a start word and a target word with the same letters
(`CARE` → `RACE`). You may only swap two letters that sit side by side.
Green tiles already sit where the target wants them, so every swap reads
clearly. The twist: **every stop that spells a real word pays +40** — a word
you did not need, found on the way (`CARE` → `ACRE` → `RACE`). Finish a
round in exactly par moves for +50.

Stuck? **HINT (H)** lights up your next swap — 3 per game, free — and
**UNDO (U)** takes a swap back. A hint never swaps for you, and undo never
pays a word twice.

## Play

Seven rounds, about four minutes, no install, no network:

1. Serve `game/` with any static server (`node serve.ts`, then open
   http://localhost:8080) and open `game/index.html` in desktop Chrome.
2. Click two neighbour tiles to swap them, or move the ⇄ cursor with
   ← → and press Space. Every swap shows its feedback at once.
3. Reach the target word to finish the round; climb all seven rungs to see
   your score, stars, and every detour word you found.

## Files

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/words.js` — the word list and the seven rounds
- `game/src/swap.js` — the pure swap mechanics (par, shortest paths, detours, hints)
- `game/src/state.js` — the game state machine, scoring, hints and undo
- `game/src/render.js` — the DOM renderer
- `game/src/input.js` — keyboard and mouse controls
- `game/src/sound.js` — tiny WebAudio blips, no audio files
- `game/src/shots.js` — the screenshot scenes (`?shot=howto|play|swap|end`)
- `game/src/config.js` — tuning, palette, scoring
- `main.ts` — hands `game/` and `screenshots/` to make.fun with `buildDossier`

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
— see the bounty page at https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
($100 in USDC, 10 places). MIT licensed.
