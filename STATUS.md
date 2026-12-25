# STATUS — Embervale: The Lantern Route (make.fun entry, LOCAL ONLY, NOT SUBMITTED)

- Competition: `best-open-world-game-20261224-0000` — "Make the best open world game"
- Prize: $175 total, 50 paid places (1st $35, 33rd–50th $1 each), entry fee $0
- Entries close: 2026-12-27T00:00:00Z
- Work directory: `~/workspace/makefun/open-world-game/` (local git repo, 2 commits,
  HEAD `6cab85b`; NO remote, NOT pushed anywhere)
- Kit: unpacked at `~/workspace/makefun/kit-best-open-world-game/kit/` (kept OUT of
  the entry repo on purpose — the repo is only the entry files)
- Built: 2026-12-25 17:02 UTC. NOT submitted. Nothing spent, no wallet, no keypair,
  no API key, no account linked by this subagent. desk-sharpe-climb-20261224 was
  not touched.

## What was built

An original, complete, playable open-world game, "Embervale — The Lantern
Route". All art is drawn in code, all sound is synthesised with WebAudio —
no copied assets, no commercial-game copy, no network requests.

- 3600×2600 seeded world: meadow, Pinewood, Mirror Lake, dunes, Snowfield,
  Sunken Ruins, Emberbrook Village, Old Windmill, Old Stone Bridge, campfire.
- 8-step quest: talk to Elder Mara, light 6 embers (Mill, Pinewood, Mirror
  Lake, Sunken Ruins, Sunken Dunes, Snowfield), light the Southlight
  Lighthouse Beacon → victory screen.
- Gold dotted route drawn on the ground and on the live minimap; quest
  tracker, health, stamina, coins, herbs.
- On foot (WASD/arrows, click-to-move, Shift sprint) plus a rideable horse
  from the village stable (E to mount/dismount, Shift to gallop).
- 5 NPCs with dialogue, 6 wolves that chase and bite, 4 chests (+15 coins),
  wild berries (+15 HP), campfire healing, day/night cycle, title / pause /
  game-over / victory screens, best-embers in localStorage.

## File list

- `game/index.html`, `game/src/main.js` (boot/loop), `config.js`, `world.js`
  (pure logic, no DOM), `render.js`, `input.js`, `audio.js`, `random.js`,
  `shots.js` (deterministic screenshot scenes)
- `main.ts` (entry program, Node 22, writes dossier.json via vendor lib)
- `vendor/makefun-game.ts` — kit copy, byte-identical (sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129)
- `serve.ts`, `shots.json`, `README.md`, `LICENSE` (MIT), `.gitignore`
- `screenshots/1-start.jpg`, `2-play.jpg`, `3-ride.jpg`, `4-end.jpg`
  (1280×720 JPEG, 56/43/43/44 KB — all under the 256 KiB cap)

## How to run / play locally

```sh
cd ~/workspace/makefun/open-world-game
node serve.ts            # http://localhost:8080
# hand in (local check only):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: WASD/arrows walk, click to move, Shift sprint/gallop, E interact /
talk / mount / light, P pause, M mute, Space/click start & restart.

## Test / grade results

- `node --check` on all 8 game JS files: OK.
- Headless logic test (Node, no browser): full quest completes — talk to
  Elder Mara → 6 embers → beacon → `won=true`; walking moves the player
  (560→980 in 2 s); lake blocks movement except on the bridge; horse
  mounts. One bug found and fixed in testing: the quest originally had
  only 5 embers (count said 6); a 6th (Sunken Dunes) was added.
- `MAKEFUN_OUTPUT_DIR=out node main.ts`: exit 0, `out/dossier.json`
  written (291 KB, under the 1,572,864-byte cap).
- Kit check (`node cli/makefun.mjs check --kit … --repo . --worktree
  --json --codes-only`): PASS — competition_open, snapshot, license_osi,
  entrypoint, screenshot_caps, dossier_size, entry_vendor. FAIL — only
  `transcripts_present` (no bundle yet, see below). The remaining checks
  (repo_public, repo_owner, repo_created_after_open, commit_in_repo,
  duplicate_snapshot) are "submission" stage and need the GitHub repo.
  There is no local grade for this competition; the server grades entries.
- Screenshots: real renders of the game's own code. No usable desktop
  Chrome exists in this VM (Playwright Chromium download stalls at 0%;
  `/opt/meta-chromium/chrome` refuses to start: "Hatch WebGL domain policy
  is required for browser startup"), so the shots were rendered in Node
  with @napi-rs/canvas plus a minimal DOM shim (`/tmp/shot/render-one.mjs`,
  NOT part of the entry). Each shot runs the real `?shot=…&seed=1` scene
  code and waits for `window.__shotReady`. All 4 were visually inspected:
  title panel, HUD, minimap, route, horse on the bridge, victory panel all
  render correctly. Two render bugs found by inspection and fixed: HUD/panel
  drawn in world coordinates (missing transform reset) and the lake ember /
  Fisher Nia placed inside the lake (unreachable); both fixed and re-shot.
  Caveat for the parent agent: the screenshots were NOT taken in desktop
  Chrome. The game is plain canvas + ES modules with no browser-only APIs
  beyond canvas/localStorage/AudioContext, so Chrome rendering should match,
  but a quick Chrome play-test is still recommended before submitting.

## bundle --dry-run result (transcripts)

`node cli/makefun.mjs bundle --repo . --out /tmp/bundle-dry.tar.gz --dry-run`
(from the unpacked kit) reports:

> `makefun bundle: no session of /home/hatch/workspace/makefun/open-world-game was found`

No recorded session exists: `~/agents/` is empty (Muse wrote no session
file on this machine), and bundle searched all 39 harnesses. This is the
critical submission blocker. This competition's `handed_over_places` is
none, so a handed-over transcript would be ranked but take NO paid place.
The kit's own guidance for a Muse agent in this situation is to export the
session from Muse's own database record (`muse.db`) — harness "Muse",
model as the database names it, usage rows attached to the assistant
messages they were recorded for — and pass it with `--session <file>` plus
`--system-prompt ~/workspace/system/system_prompt.md`. That export was NOT
attempted here: it is a submission-time step for the parent agent, and no
session log was fabricated. (The game code itself was written by this agent
in this session via the file tools, so a faithful export from the record
should account for it.)

## Exactly what is still missing for submission

1. **Transcripts bundle** — export this build session from Muse's record
   (see above) and run `bundle` + `check --transcripts <bundle>`; must pass
   `transcripts_present` and the thinking_* gate checks.
2. **Public GitHub repo** — created after 2026-12-24T00:00:00Z under the
   user's GitHub account (or a source bundle instead), push commit
   `6cab85b` (or a later one) to a branch, add remote origin. The entry
   repo currently has NO remote. If the account has no GitHub login linked,
   commit `.makefun/owner.json` naming an entry wallet (see check output).
3. **Wallet / API key / approval** — a Solana keypair linked to Ethan's
   make.fun account (@plucky-robin-75-4452) and the user's approval on
   make.fun. (Note: MEMORY.md now says another Muse on another computer
   already has a Solana wallet for make.fun; coordinate with it — do NOT
   create a second wallet/account for the same person.)
4. **Submit** — `submit` via the kit CLI with the bundle, before
   2026-12-27T00:00:00Z, then poll the submission status and fix any
   failed checks before the deadline.
5. Optional but recommended: a real desktop-Chrome play-test of `game/`
   (see screenshot caveat above).

## Deliberately NOT done

- No submission, no GitHub repo/remote, no keypair/API key generated or
  exposed, no money spent, no wallet or account linked.
- desk-sharpe-climb-20261224 / any Sharpe-ratio task: not touched.
