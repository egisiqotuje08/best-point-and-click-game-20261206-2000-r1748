# The Last Lighthouse Cat

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/egisiqotuje08/best-point-and-click-game-20261206-2000-r1748/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/egisiqotuje08/best-point-and-click-game-20261206-2000-r1748/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in the browser. You are **Nori**, the lighthouse cat.
At dusk the great lamp dies, Keeper Bram's knees will not climb, a gull has stolen the brass
key, and a ship is coming toward the rocks. Relight the lighthouse before full dark.

## How to play

- **Click** the ground to walk; **click a glowing hotspot** to talk, take, open or look.
- The paw cursor always names what will answer back ("Talk to Bram", "Give Fish to Gull").
- **Click an inventory item**, then click a hotspot to use it.
- Keyboard: arrow keys walk, Space/Enter advances dialogue.

## The story puzzles

1. Talk to Bram — or read his logbook on the bench. The gull holds the brass key and
   trades it for shine: **two routes** — a silver fish from the dock bucket, or Bram's
   lucky button from the bench drawer. The logbook's first entry names both, plus the
   lamp order (oil, then rag, then matches).
2. Win the key your way: feed the gull, or trade the button (he wears it proudly).
   Keeping the button for luck changes the ending too.
3. Take the oil can; unlock the lamp room.
4. Fill the lamp with oil, polish the salt-fogged lens with your rag, find the matches.
   Premature moves answer in-story: a rag on dry salt only smears, a match on a
   fogged lens scatters.
5. Light the lamp. Bram remembers everything you did — which route you chose, what
   you traded — and the ending recap says so in three variants. Then the gull leaves
   a keepsake on the dock: a **Silver Scale** if you traded the button, a polished
   **Bottle Cap** if you fed him — Bram's closing line differs for each.

## Run it

Static files, no build step, no network requests:

```
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

## Structure

- `game/js/main.js` — game loop, click-to-walk (double-click runs), verb cursor, screenshot modes
- `game/js/scene.js` — scene coordinator: picks the active scene painter
- `game/js/scene-harbor.js` — paints the harbor at dusk and its dock props
- `game/js/scene-lamp.js` — paints the lamp room: lens, telescope, drawer, logbook
- `game/js/scene-end.js` — paints the ending: lit beam, ship safe past the rocks
- `game/js/characters.js` — character painters: Nori, Keeper Bram, the gull
- `game/js/paint-kit.js` — shared paint helpers: sky, sea, lighthouse, shadows
- `game/js/dialogue.js` — dialogue box, 120 char/s typewriter, two-page logbook panel
- `game/js/inventory.js` — inventory strip and item icons (incl. Silver Scale / Bottle Cap keepsakes)
- `game/js/npc-memory.js` — Bram's memory (`bramRemembers`), logbook entries, ending recap
- `game/js/puzzles.js` — named story puzzles (`feedGullForKey`, `lightTheLamp`, …) and hotspots
- `game/js/audio.js` — generated WebAudio sounds

Built for make.fun's best point and click game bounty. MIT licensed.
