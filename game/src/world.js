// Embervale world: pure game logic, no drawing and no browser in it. A fixed
// 3600x2600 world with biomes, a seven-stop quest route, NPCs, wolves, chests,
// berries, a rideable horse, and a day cycle. step() advances one fixed step
// and returns what happened as bit flags.
import { WORLD, PLAYER, WOLF, QUEST, NPCS } from './config.js';
import { createRandom, hash2, noise2 } from './random.js';

export const EVENT_EMBER = 1;
export const EVENT_COIN = 2;
export const EVENT_HIT = 4;
export const EVENT_HEAL = 8;
export const EVENT_WIN = 16;
export const EVENT_OVER = 32;
export const EVENT_MOUNT = 64;
export const EVENT_TALK = 128;

// Lake ellipse (east), snowfield (north-east), dunes (south-east), pinewood (north-west).
export function biomeAt(x, y) {
  const lx = (x - 2480) / 560, ly = (y - 820) / 420;
  if (lx * lx + ly * ly < 1) return 'lake';
  if (x > 2620 && y < 700) return 'snow';
  if (x > 2700 && y > 1750) return 'sand';
  if (x < 1500 && y < 950) return 'forest';
  return 'meadow';
}

function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

export function createWorld(seed) {
  const random = createRandom(seed);
  // Deterministic scatter: trees, rocks, flowers, bushes. Kept out of the
  // quest path, the lake, the village green and the bridge.
  const trees = [];
  const rocks = [];
  const flowers = [];
  for (let i = 0; i < 520; i += 1) {
    const x = 80 + random() * (WORLD.width - 160);
    const y = 80 + random() * (WORLD.height - 160);
    const b = biomeAt(x, y);
    if (b === 'lake') continue;
    if (dist(x, y, 560, 1180) < 220) continue;
    if (dist(x, y, 2050, 1080) < 120) continue;
    const r = random();
    if (b === 'forest' || (b === 'meadow' && r < 0.35)) trees.push({ x, y, s: 0.8 + random() * 0.7, pine: b === 'forest' || random() < 0.6 });
    else if (r < 0.55) rocks.push({ x, y, s: 0.6 + random() * 0.9 });
    else if (b === 'meadow' && r < 0.85) flowers.push({ x, y, c: ['#e86a8a', '#f2c94c', '#b48ae8', '#ffffff'][Math.floor(random() * 4)] });
  }
  const berries = [];
  for (let i = 0; i < 9; i += 1) {
    berries.push({ x: 300 + random() * 3000, y: 300 + random() * 2000, taken: false });
  }
  const chests = [
    { x: 900, y: 900, opened: false }, { x: 2150, y: 1500, opened: false },
    { x: 3050, y: 1250, opened: false }, { x: 1250, y: 2050, opened: false },
  ];
  const wolves = [];
  const dens = [[1200, 700], [1500, 1600], [2600, 600], [2100, 1900], [800, 1500], [3200, 1500]];
  for (const [x, y] of dens) wolves.push({ x, y, hx: x, hy: y, cooldown: 0, phase: random() * 6.28 });

  const state = {
    seed,
    player: { x: 560, y: 1330, dirX: 0, dirY: 1, mounted: false, hp: PLAYER.maxHp, stamina: PLAYER.maxStamina, invulnerable: 0 },
    horse: { x: 700, y: 1300, mounted: false },
    questStep: 0, embers: 0, coins: 0, herbs: 0,
    time: 0, dayTime: 0.35, // 0..1, morning start
    won: false, over: false, elapsed: 0,
    message: '', messageTimer: 0, talk: null, talkTimer: 0,
    trees, rocks, flowers, berries, chests, wolves,
    route: QUEST.map((q) => ({ x: q.x, y: q.y })),
  };

  function say(text, seconds = 3) { state.message = text; state.messageTimer = seconds; }

  function reset() {
    state.player.x = 560; state.player.y = 1330; state.player.dirX = 0; state.player.dirY = 1;
    state.player.mounted = false; state.player.hp = PLAYER.maxHp; state.player.stamina = PLAYER.maxStamina;
    state.player.invulnerable = 0;
    state.horse.x = 700; state.horse.y = 1300; state.horse.mounted = false;
    state.questStep = 0; state.embers = 0; state.coins = 0; state.herbs = 0;
    state.time = 0; state.dayTime = 0.35; state.won = false; state.over = false; state.elapsed = 0;
    state.message = ''; state.talk = null;
    for (const b of state.berries) b.taken = false;
    for (const c of state.chests) c.opened = false;
    state.wolves.forEach((w, i) => { w.x = dens[i][0]; w.y = dens[i][1]; w.cooldown = 0; });
  }

  function blocked(x, y) {
    if (x < 24 || y < 24 || x > WORLD.width - 24 || y > WORLD.height - 24) return true;
    if (biomeAt(x, y) === 'lake') {
      // The old stone bridge crosses the lake's west arm.
      if (y > 1020 && y < 1140 && x > 1900 && x < 2260) return false;
      return true;
    }
    for (const t of state.trees) if (dist(x, y, t.x, t.y) < 14 * t.s) return true;
    for (const r of state.rocks) if (dist(x, y, r.x, r.y) < 13 * r.s) return true;
    return false;
  }

  function nearestInteract() {
    const p = state.player;
    const step = QUEST[state.questStep];
    if (step && step.kind !== 'talk' && dist(p.x, p.y, step.x, step.y) < 56) return { type: step.kind, step };
    if (step && step.kind === 'talk') {
      const npc = NPCS[0];
      if (dist(p.x, p.y, npc.x, npc.y) < 70) return { type: 'talk', npc };
    }
    for (const npc of NPCS) if (dist(p.x, p.y, npc.x, npc.y) < 64) return { type: 'talk', npc };
    if (!state.horse.mounted && dist(p.x, p.y, state.horse.x, state.horse.y) < 60) return { type: 'horse' };
    if (state.player.mounted) return { type: 'dismount' };
    for (const c of state.chests) if (!c.opened && dist(p.x, p.y, c.x, c.y) < 56) return { type: 'chest', chest: c };
    for (const b of state.berries) if (!b.taken && dist(p.x, p.y, b.x, b.y) < 44) return { type: 'berry', berry: b };
    return null;
  }

  function interact() {
    const it = nearestInteract();
    if (!it) return 0;
    const p = state.player;
    if (it.type === 'talk') {
      state.talk = it.npc; state.talkTimer = 6;
      if (state.questStep === 0 && it.npc.name === 'Elder Mara') {
        state.questStep = 1; say('Quest begun: light the Mill Ember at the Old Windmill.', 4);
      }
      return EVENT_TALK;
    }
    if (it.type === 'horse') {
      state.horse.mounted = true; p.mounted = true;
      say('You mount your horse — hold Shift to gallop.', 3);
      return EVENT_MOUNT;
    }
    if (it.type === 'dismount') {
      state.horse.mounted = false; p.mounted = false;
      state.horse.x = p.x + 30; state.horse.y = p.y + 20;
      return EVENT_MOUNT;
    }
    if (it.type === 'chest') {
      it.chest.opened = true; state.coins += 15;
      say('Chest opened: +15 coins.', 3);
      return EVENT_COIN;
    }
    if (it.type === 'berry') {
      it.berry.taken = true; state.herbs += 1;
      p.hp = Math.min(PLAYER.maxHp, p.hp + 15);
      say('Wild berries: +15 health.', 3);
      return EVENT_HEAL;
    }
    if (it.type === 'ember') {
      state.embers += 1; state.questStep += 1;
      const next = QUEST[state.questStep];
      say(next ? `Ember ${state.embers} of 6 lit. Next: ${next.name} — ${next.place}.` : 'All embers lit!', 4);
      return EVENT_EMBER;
    }
    if (it.type === 'beacon') {
      state.won = true;
      say('The Southlight Beacon burns again — Embervale is lit!', 6);
      return EVENT_EMBER | EVENT_WIN;
    }
    return 0;
  }

  // Move toward a click target, or by keyboard vector. Returns events.
  function step(dt, input, clickTarget) {
    if (state.won || state.over) return 0;
    let events = 0;
    state.elapsed += dt; state.time += dt;
    state.dayTime = (state.dayTime + dt / 240) % 1; // a full day every 4 minutes
    if (state.messageTimer > 0) { state.messageTimer -= dt; if (state.messageTimer <= 0) state.message = ''; }
    if (state.talkTimer > 0) { state.talkTimer -= dt; if (state.talkTimer <= 0) state.talk = null; }

    const p = state.player;
    if (p.invulnerable > 0) p.invulnerable -= dt;
    let mx = input.x, my = input.y;
    if (clickTarget) {
      const dx = clickTarget.x - p.x, dy = clickTarget.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) { mx = dx / d; my = dy / d; } else { mx = 0; my = 0; }
    }
    const len = Math.hypot(mx, my);
    if (len > 0) { mx /= len; my /= len; p.dirX = mx; p.dirY = my; }
    const sprinting = input.sprint && len > 0 && p.stamina > 1;
    const speed = p.mounted ? (sprinting ? PLAYER.horseSprint : PLAYER.horseSpeed) : (sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed);
    if (sprinting) p.stamina = Math.max(0, p.stamina - PLAYER.sprintDrain * dt);
    else p.stamina = Math.min(PLAYER.maxStamina, p.stamina + PLAYER.regen * dt);
    const nx = p.x + mx * speed * dt, ny = p.y + my * speed * dt;
    if (!blocked(nx, p.y)) p.x = nx;
    if (!blocked(p.x, ny)) p.y = ny;
    if (p.mounted) { state.horse.x = p.x; state.horse.y = p.y + 6; }

    // Campfire rest heals slowly.
    if (dist(p.x, p.y, 1450, 1250) < 70) p.hp = Math.min(PLAYER.maxHp, p.hp + 4 * dt);

    // Wolves roam, chase and bite.
    for (const w of state.wolves) {
      w.phase += dt;
      const d = dist(w.x, w.y, p.x, p.y);
      if (d < WOLF.chase && p.invulnerable <= 0) {
        const dx = (p.x - w.x) / (d || 1), dy = (p.y - w.y) / (d || 1);
        w.x += dx * WOLF.speed * dt; w.y += dy * WOLF.speed * dt;
        if (d < WOLF.radius + PLAYER.radius + 4 && w.cooldown <= 0) {
          p.hp -= WOLF.damage; p.invulnerable = PLAYER.invulnerable; w.cooldown = WOLF.attackCooldown;
          say('A wolf bites you! (-12 health)', 2);
          events |= EVENT_HIT;
          if (p.hp <= 0) { p.hp = 0; state.over = true; events |= EVENT_OVER; return events; }
        }
      } else {
        w.x += Math.cos(w.phase * 0.7) * 28 * dt;
        w.y += Math.sin(w.phase * 0.9) * 28 * dt;
        const hd = dist(w.x, w.y, w.hx, w.hy);
        if (hd > 260) { w.x += (w.hx - w.x) / hd * 40 * dt; w.y += (w.hy - w.y) / hd * 40 * dt; }
      }
      if (w.cooldown > 0) w.cooldown -= dt;
    }
    return events;
  }

  reset();
  return { state, reset, step, interact, nearestInteract, biomeAt, trees: state.trees };
}

export { noise2, hash2 };
