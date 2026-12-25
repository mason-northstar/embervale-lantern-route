// Embervale — The Lantern Route. Boot and the one loop: input is read every
// frame, the world advances in fixed 1/60 s steps, and the renderer paints
// what is there. Screens: title, play, paused, game over, victory.
// ?seed=N fixes the world. ?shot=start|play|ride|end stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP, VIEW, WORLD } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COIN, EVENT_EMBER, EVENT_HIT, EVENT_HEAL, EVENT_MOUNT, EVENT_OVER, EVENT_TALK, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_INTERACT, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas, world);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private mode */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, '', world.state.elapsed);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  // Click-to-move needs screen -> world coordinates for the current camera.
  let cam = { x: world.state.player.x, y: world.state.player.y };
  const input = createInput(canvas, (cx, cy) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    const vx = (cx - rect.left) * (canvas.width / rect.width);
    const vy = (cy - rect.top) * (canvas.height / rect.height);
    const worldX = cam.x + (vx - canvas.width / 2) / scale;
    const worldY = cam.y + (vy - canvas.height / 2) / scale;
    return { x: Math.max(0, Math.min(WORLD.width, worldX)), y: Math.max(0, Math.min(WORLD.height, worldY)) };
  });
  let screen = SCREEN_TITLE;
  let best = readBest();
  let clickTarget = null;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) { status.textContent = message; }
  function startGame() {
    world.reset(); accumulator = 0; clickTarget = null; screen = SCREEN_PLAY;
    audio.unlock(); audio.click();
    announce('Playing. Talk to Elder Mara in Emberbrook Village to begin the Lantern Route.');
  }
  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.embers > best) { best = world.state.embers; saveBest(best); }
    announce(`You fell. Embers ${world.state.embers} of 6.`);
  }
  function winGame() {
    screen = SCREEN_WIN;
    best = 6; saveBest(best);
    audio.win();
    announce('The Southlight Beacon burns again. Embervale is lit!');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) { const m = audio.toggleMute(); announce(m ? 'Sound off.' : 'Sound on.'); }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN)) { startGame(); return; }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); return; }
    if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }
    if (actions & ACTION_INTERACT && screen === SCREEN_PLAY) {
      const ev = world.interact();
      if (ev & EVENT_TALK) audio.talk();
      if (ev & EVENT_EMBER) audio.pickup();
      if (ev & EVENT_COIN) audio.coin();
      if (ev & EVENT_HEAL) audio.pickup();
      if (ev & EVENT_MOUNT) audio.mount();
      if (ev & EVENT_WIN) winGame();
    }
    const ct = input.takeClickTarget();
    if (ct) clickTarget = ct;
  }

  function step() {
    if (screen === SCREEN_TITLE) return;
    const v = input.vector();
    // Keyboard input cancels a click target.
    if (v.x !== 0 || v.y !== 0) clickTarget = null;
    const events = world.step(STEP, v, clickTarget);
    if (clickTarget) {
      const d = Math.hypot(clickTarget.x - world.state.player.x, clickTarget.y - world.state.player.y);
      if (d < 14) clickTarget = null;
    }
    if (events & EVENT_HIT) audio.hit();
    if (events & EVENT_EMBER) audio.pickup();
    if (events & EVENT_COIN) audio.coin();
    if (events & EVENT_OVER) endGame();
    else if (events & EVENT_WIN) winGame();
  }

  function interactLabel() {
    if (screen !== SCREEN_PLAY) return '';
    const it = world.nearestInteract();
    if (!it) return '';
    if (it.type === 'talk') return `Talk to ${it.npc.name}`;
    if (it.type === 'horse') return 'Mount your horse';
    if (it.type === 'dismount') return 'Dismount';
    if (it.type === 'chest') return 'Open the chest';
    if (it.type === 'berry') return 'Pick wild berries';
    if (it.type === 'ember') return 'Light the ember';
    if (it.type === 'beacon') return 'Light the lighthouse beacon';
    return '';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) { step(); accumulator -= STEP; if (screen !== SCREEN_PLAY) break; }
    } else accumulator = 0;
    cam = { x: world.state.player.x, y: world.state.player.y };
    renderer.draw(world.state, screen, best, interactLabel(), world.state.elapsed);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Embervale: The Lantern Route. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
