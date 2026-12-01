# Tide Rush — Best Arcade Game

[![Tide Rush — Best Arcade Game](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/micayuna/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/micayuna/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Tide Rush** is an original arcade game: you steer a manta ray through a
neon reef, scoop up pearls, and thread the gap between spiked mines,
electric eels and pulsing jellyfish. Every wave scrolls faster and spawns
denser hazards — survive, chain pearls into combos, and cash in near-misses
for bonus points.

## How to play

- **Move:** Arrow keys / WASD, or steer the manta with the mouse.
- **Dash:** Space — a burst of speed with a blink of invulnerability.
  Pearls caught mid-dash pay double.
- **Collect:** Pearls are +10 × your combo multiplier (up to x8). Golden
  pearls are +50 × multiplier. A pearl chain inside 2.5 s keeps the combo
  alive.
- **Risk pays:** grazing a mine or eel without touching it is a
  **NEAR MISS +5**.
- **Power-ups:** a starfish shield blocks one hit; a heart restores a life.
- **Lives:** 3. Every wave lasts 26 seconds; clearing one pays +100 and the
  next wave arrives faster and denser.
- **Restart:** press **R** or click after game over — instant, no waiting.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network requests, no external files: all art is drawn in code
and all sound is synthesized with WebAudio.

Deterministic screenshot states (for the entry's screenshots):

- `?shot=start` — title screen
- `?shot=play` — dense mid-game action (the cover)
- `?shot=wave` — late wave, minefield + eel pack
- `?shot=over` — game over with final score

Add `&seed=N` to pick the seeded layout.

## Files

- `game/src/config.js` — tuning: speeds, scores, wave growth
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sounds and bass pulse
- `game/src/world.js` — simulation: player, spawns, collisions, combo
- `game/src/render.js` — all drawing: reef, manta, HUD, screens
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot + game loop
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged
