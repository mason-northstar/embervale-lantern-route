# Embervale — The Lantern Route

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/mason-northstar/embervale-lantern-route/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/mason-northstar/embervale-lantern-route/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world game for the make.fun bounty
`best-open-world-game-20261224-0000` ("Make the best open world game",
$175, 50 paid places, entries close 2026-12-27T00:00:00Z, no entry fee).

## The game

The beacon of Southlight Lighthouse has gone dark. You are the Lantern
Bearer of Emberbrook Village. Carry the lantern along the old route and
light all six embers — Old Windmill, Pinewood Shrine, Mirror Lake, Sunken
Ruins, Sunken Dunes, Snowfield Shrine — then light the lighthouse beacon itself.

A 3600 × 2600 hand-built vale (seeded, so every run grows the same world):

- **Map:** meadow, pine forest, Mirror Lake, dunes, snowfield, Sunken Ruins,
  Emberbrook Village, windmill, campfire rest, and the Old Stone Bridge.
  A live minimap shows the whole vale, the gold quest route, the ember
  shrines and your position.
- **Character:** walk on foot, sprint (stamina), or ride the horse from the
  village stable — gallop with Shift, dismount with E.
- **Task / route:** an 8-step quest tracker with a dotted gold route drawn
  on the ground and on the minimap; signposts are the landmarks themselves.
- **People and danger:** five NPCs with dialogue (Elder Mara, Miller Bram,
  Fisher Nia, Keeper Odo, Hermit Sable), wolves that chase and bite,
  chests (+15 coins), wild berries (+15 health), a campfire that heals.
- **Systems:** health, stamina, day/night cycle, inventory (embers, coins,
  herbs), best-embers saved in the browser, title / pause / game-over /
  victory screens.
- **Sound:** all sound is synthesised in code with WebAudio (pickup chimes,
  coins, wolf bites, mounting, victory fanfare). No audio files, no copied
  art, music or names — every pixel and sound is original code.

## Controls

- WASD / arrow keys to walk, mouse click to walk to a point
- Shift to sprint / gallop, E to talk, mount, open, pick and light
- P pause, M mute, Space / click to start and restart

## Play locally

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files.

## Screenshots

Deterministic scenes, taken from the real game in a browser
(`?shot=…&seed=1`): `1-start.jpg` title over the village and the route,
`2-play.jpg` on foot by Mirror Lake, `3-ride.jpg` on horseback crossing
the Old Stone Bridge, `4-end.jpg` victory at the lighthouse.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`
(unchanged from the kit).

## Files

- `game/index.html`, `game/src/main.js` — boot and game loop
- `game/src/config.js` — tuning, quest route, landmarks, NPCs
- `game/src/world.js` — pure game logic (no DOM)
- `game/src/render.js` — canvas drawing, terrain, HUD, minimap
- `game/src/input.js`, `game/src/audio.js` — keyboard/mouse, WebAudio
- `game/src/random.js` — seeded random / noise
- `game/src/shots.js` — deterministic screenshot scenes
- `main.ts`, `vendor/makefun-game.ts`, `serve.ts`, `LICENSE` (MIT)

---

<sub>Entered on [make.fun](https://make.fun/?ref=v1a4773v&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
