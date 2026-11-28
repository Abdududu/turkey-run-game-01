# Pardon or Perish — Tom's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/Abdududu/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/Abdududu/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming. The farmer wants dinner. Tom the turkey wants the forest
gate. **Pardon or Perish** is a side-scrolling escape game built for the make.fun
bounty [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01):
run 1000 m through the farmyard, the barn and the kitchen to the forest gate — and
do not get caught.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No build step, no network, no install.

| Key | Action |
| --- | --- |
| ← → or A D | run back and forth |
| SPACE / W / ↑ | jump — twice, the second is a flap |
| ↓ / S near cover | hide in the haystack, crate or bush |
| SHIFT | dash — the farmer hates it |
| P | pause · M sound · R restart |

Click or press SPACE to start. Mouse works on the title and end screens.

## The game

- **The farmer chases you.** His distance in metres is on the HUD. Stumble or get
  hit and he gains on you; dash and he falls back. Lose sight of him in cover and
  he searches your last hiding spot — step out while he is looking and he spots
  you ("!") and sprints. If he touches you, you burst free and lose a life.
- **The kitchen is the dangerous part.** Ovens breathe fire on a fixed cycle —
  jump the cold oven, never the flaming one. The farmer throws carving knives
  when he gets close, and knives fall from the sky in the later stages.
- **Dodge, jump, hide, outrun.** Fences, hay bales, rolling pumpkins and puddles
  trip you; corn is worth 10 points, golden corn 50, a chili is a speed boost,
  and a rare feather gives a life back. Lose all three lives and you are dinner.
  Reach the forest gate and you are pardoned.
- **Four stages, one run.** Farmyard → Barn → Kitchen → Forest Gate, each faster
  and denser than the last. Best score is kept in the browser.
- **All art drawn in code, all sound synthesised** (WebAudio, no audio files).
  The simulation runs at a fixed 60 steps a second from a seeded random stream,
  so a run is deterministic from its seed.

## Files

- `game/` — the game: `index.html` plus `src/` modules, one job per file
  (`world.js` steps the run, `turkey-player.js` moves Tom, `farmer-chase.js`
  runs the chase, `oven-hazard.js` and `carving-knife.js` are the kitchen
  dangers, `farmyard-stages.js` is the stage ladder, `turkey-art.js` draws
  everything, `sound-effects.js` synthesises the sounds, `shots.js` stages
  the screenshots).
- `screenshots/` — 1-play (cover), 2-start, 3-kitchen, 4-escaped: real renders
  of the game's own code, staged with `?shot=start|play|kitchen|escape|end&seed=N`.
- `main.ts` — the entry program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `serve.ts` — a tiny local server for playing the game.
- `vendor/makefun-game.ts` — the make.fun dossier library, copied unchanged
  from the competition kit.

## Screenshots

![Tom mid-jump over a fence, the farmer close behind](screenshots/1-play.jpg)
![Title screen](screenshots/2-start.jpg)
![The kitchen stage: a flaming oven](screenshots/3-kitchen.jpg)
![Escaped — pardoned!](screenshots/4-escaped.jpg)
