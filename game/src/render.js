// Drawing only: the world's state in, pixels out. The terrain is painted once
// onto an offscreen canvas; each frame draws the visible slice, then the route,
// landmarks, characters, HUD, minimap and panels. Logical view 1280x720.
import { VIEW, WORLD, QUEST, LANDMARKS, NPCS, PALETTE, FONT, PLAYER } from './config.js';
import { biomeAt } from './world.js';
import { noise2 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const DAY_TINTS = [
  { t: 0.0, c: 'rgba(10,16,48,0.42)' }, { t: 0.22, c: 'rgba(10,16,48,0.0)' },
  { t: 0.45, c: 'rgba(255,220,140,0.06)' }, { t: 0.62, c: 'rgba(255,150,60,0.10)' },
  { t: 0.75, c: 'rgba(10,16,48,0.35)' }, { t: 1.0, c: 'rgba(10,16,48,0.42)' },
];

export function createRenderer(canvas, world) {
  const ctx = canvas.getContext('2d');
  const terrain = document.createElement('canvas');
  terrain.width = WORLD.width; terrain.height = WORLD.height;
  paintTerrain(terrain.getContext('2d'), world.state);

  function paintTerrain(g, st) {
    // Base ground by biome, tile by tile for texture.
    for (let ty = 0; ty < WORLD.height / 80; ty += 1) {
      for (let tx = 0; tx < WORLD.width / 80; tx += 1) {
        const x = tx * 80, y = ty * 80;
        const b = biomeAt(x + 40, y + 40);
        const n = noise2(tx * 0.7, ty * 0.7, 7);
        g.fillStyle = b === 'lake' ? (n > 0.5 ? PALETTE.lake : PALETTE.lakeDeep)
          : b === 'snow' ? (n > 0.5 ? PALETTE.snow : PALETTE.snow2)
          : b === 'sand' ? PALETTE.sand
          : b === 'forest' ? (n > 0.5 ? PALETTE.forest : PALETTE.forestFloor)
          : (n > 0.5 ? PALETTE.meadow : PALETTE.meadow2);
        g.fillRect(x, y, 80, 80);
      }
    }
    // Lake shore, bridge, paths between landmarks, village green.
    g.strokeStyle = PALETTE.sand; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.ellipse(2480, 820, 560, 420, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#b09a6a';
    g.fillRect(1900, 1020, 360, 120); // old stone bridge
    g.strokeStyle = PALETTE.path; g.lineWidth = 16;
    g.beginPath();
    g.moveTo(560, 1180); g.lineTo(380, 640); g.lineTo(980, 420); g.lineTo(2380, 760);
    g.lineTo(1780, 1760); g.lineTo(3100, 2050); g.lineTo(2960, 380); g.lineTo(1820, 2340); g.stroke();
    g.fillStyle = '#a8c98a'; g.beginPath(); g.ellipse(560, 1180, 220, 160, 0, 0, Math.PI * 2); g.fill();
    // Village houses, windmill, ruins, lighthouse, campfire.
    for (const [hx, hy, c] of [[460, 1100, '#c98a5a'], [640, 1080, '#b87a4a'], [520, 1280, '#d8a06a'], [660, 1240, '#c98a5a']]) {
      g.fillStyle = c; g.fillRect(hx - 26, hy - 22, 52, 44);
      g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(hx - 30, hy - 20); g.lineTo(hx, hy - 48); g.lineTo(hx + 30, hy - 20); g.fill();
    }
    g.fillStyle = '#e8e0c8'; g.fillRect(372, 560, 16, 90); // windmill tower
    g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(380, 560); g.lineTo(420, 600); g.lineTo(380, 640); g.lineTo(340, 600); g.fill();
    g.fillStyle = '#9a938a';
    for (const [rx, ry, rw, rh] of [[1720, 1700, 120, 26], [1740, 1780, 80, 22], [1820, 1720, 26, 90], [1680, 1800, 60, 20]]) g.fillRect(rx, ry, rw, rh);
    g.fillStyle = '#f4f4f4'; g.fillRect(1808, 2200, 24, 140); // lighthouse
    g.fillStyle = '#e5534b'; g.fillRect(1804, 2180, 32, 22);
    g.fillStyle = '#8a5a2a'; g.beginPath(); g.arc(1450, 1250, 26, 0, Math.PI * 2); g.fill();
    // Trees and rocks.
    for (const t of st.trees) {
      g.fillStyle = '#6a4a2a'; g.fillRect(t.x - 3, t.y, 6, 12 * t.s);
      g.fillStyle = t.pine ? '#2f5d2a' : '#4e7d3a';
      g.beginPath(); g.arc(t.x, t.y - 8 * t.s, 16 * t.s, 0, Math.PI * 2); g.fill();
      g.fillStyle = t.pine ? '#3a6e33' : '#5d8a44';
      g.beginPath(); g.arc(t.x - 6, t.y - 14 * t.s, 10 * t.s, 0, Math.PI * 2); g.fill();
    }
    for (const r of st.rocks) { g.fillStyle = PALETTE.rock; g.beginPath(); g.arc(r.x, r.y, 11 * r.s, 0, Math.PI * 2); g.fill(); }
    for (const f of st.flowers) { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, 3, 0, Math.PI * 2); g.fill(); }
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }
  resize();
  window.addEventListener('resize', resize);

  const view = { scale: 1, x: 0, y: 0 };
  function computeView(camX, camY, zoom = 1) {
    const w = canvas.width, h = canvas.height;
    view.scale = Math.min(w / VIEW.width, h / VIEW.height) * zoom;
    view.x = w / 2 - camX * view.scale;
    view.y = h / 2 - camY * view.scale;
  }

  function text(s, x, y, size, color, align = 'left', weight = '') {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  }
  function circle(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function bar(x, y, w, h, frac, color, bg = 'rgba(0,0,0,0.55)') {
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  }

  function drawRoute(g, stepDone) {
    g.strokeStyle = PALETTE.gold; g.lineWidth = 5; g.setLineDash([14, 10]);
    g.beginPath();
    QUEST.forEach((q, i) => { if (i === 0) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y); });
    g.stroke(); g.setLineDash([]);
    QUEST.forEach((q, i) => {
      const done = i < stepDone;
      circle(q.x, q.y, done ? 10 : 13, done ? '#7fc94c' : PALETTE.ember);
      g.fillStyle = '#201408'; g.font = `bold 13px ${FONT}`; g.textAlign = 'center';
      g.fillText(String(i + 1), q.x, q.y + 5);
    });
  }

  function drawCharacter(g, st, t) {
    const p = st.player;
    const bob = Math.sin(t * 8) * 2;
    if (p.mounted) {
      // Horse: brown body, neck, legs, rider on top.
      g.fillStyle = '#8a5a2a'; g.fillRect(p.x - 26, p.y - 8, 52, 18);
      circle(p.x + 26, p.y - 14, 10, '#8a5a2a'); circle(p.x - 26, p.y - 12, 8, '#6a4520');
      g.fillStyle = '#5a3a1a'; g.fillRect(p.x - 22, p.y + 8, 5, 14); g.fillRect(p.x + 16, p.y + 8, 5, 14);
      g.fillStyle = '#3a6ea8'; circle(p.x, p.y - 22 + bob, 11, '#3a6ea8');
      g.fillStyle = '#f2c94c'; g.fillRect(p.x - 4, p.y - 34 + bob, 8, 6);
    } else {
      if (p.invulnerable > 0 && Math.floor(p.invulnerable * 10) % 2 === 0) return;
      g.fillStyle = '#3a6ea8'; circle(p.x, p.y - 6 + bob, 13, '#3a6ea8'); // body
      circle(p.x, p.y - 22 + bob, 9, '#e8b98a'); // head
      g.fillStyle = '#5a3a1a'; g.fillRect(p.x - 9, p.y - 30 + bob, 18, 6); // hair / hat brim
      g.fillStyle = '#f2c94c'; g.fillRect(p.x - 3, p.y - 38 + bob, 6, 8); // lantern on the hat
      // Direction indicator.
      g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(p.x, p.y - 6); g.lineTo(p.x + p.dirX * 22, p.y - 6 + p.dirY * 22); g.stroke();
    }
    // Name tag.
    g.font = `12px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center';
    g.fillText(p.mounted ? 'You — on horseback' : 'You — Lantern Bearer', p.x, p.y + 34);
  }

  function drawWorld(g, st, t) {
    const p = st.player;
    computeView(p.x, p.y);
    g.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    g.drawImage(terrain, 0, 0);
    drawRoute(g, st.questStep);
    // Ember shrines and beacon.
    QUEST.forEach((q, i) => {
      if (q.kind === 'talk') return;
      const lit = i < st.questStep || (q.kind === 'beacon' && st.won);
      g.fillStyle = '#6a6a6a'; g.fillRect(q.x - 14, q.y - 10, 28, 20);
      circle(q.x, q.y - 18, lit ? 12 : 8, lit ? PALETTE.ember : '#888');
      if (lit) { g.strokeStyle = 'rgba(255,154,60,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y - 18, 18 + Math.sin(t * 3) * 3, 0, Math.PI * 2); g.stroke(); }
    });
    if (st.won) { // beacon beam
      g.strokeStyle = 'rgba(255,220,120,0.85)'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(1820, 2190); g.lineTo(1820, 1900); g.stroke();
    }
    for (const c of st.chests) {
      g.fillStyle = c.opened ? '#6a5a3a' : '#8a6a2a'; g.fillRect(c.x - 14, c.y - 10, 28, 20);
      g.fillStyle = PALETTE.gold; g.fillRect(c.x - 14, c.y - 10, 28, 4);
    }
    for (const b of st.berries) if (!b.taken) { circle(b.x, b.y, 7, '#2f5d2a'); circle(b.x - 3, b.y - 3, 3, '#e5534b'); circle(b.x + 4, b.y, 3, '#e5534b'); }
    // Campfire.
    g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(1450, 1242, 8 + Math.sin(t * 6) * 2, 0, Math.PI * 2); g.fill();
    for (const npc of NPCS) {
      circle(npc.x, npc.y - 6, 12, npc.color); circle(npc.x, npc.y - 22, 8, '#e8b98a');
      g.font = `11px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(npc.name, npc.x, npc.y + 30);
    }
    // Horse at the stable when not mounted.
    if (!st.horse.mounted) {
      g.fillStyle = '#8a5a2a'; g.fillRect(st.horse.x - 24, st.horse.y - 8, 48, 16);
      circle(st.horse.x + 24, st.horse.y - 12, 9, '#8a5a2a');
      g.font = `11px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('Horse — press E to ride', st.horse.x, st.horse.y + 32);
    }
    for (const w of st.wolves) {
      g.fillStyle = '#5a5a60'; circle(w.x, w.y, WOLF_RADIUS, '#5a5a60');
      circle(w.x + 12, w.y - 6, 6, '#5a5a60');
      g.fillStyle = '#e5534b'; circle(w.x + 14, w.y - 8, 2, '#e5534b');
    }
    drawCharacter(g, st, t);
    // Landmark labels.
    g.font = `bold 15px ${FONT}`; g.fillStyle = 'rgba(255,255,255,0.9)'; g.textAlign = 'center';
    for (const lm of LANDMARKS) g.fillText(lm.name, lm.x, lm.y - 58);
    // Day tint.
    const dt = st.dayTime;
    let tint = null;
    for (let i = 0; i < DAY_TINTS.length - 1; i += 1) {
      if (dt >= DAY_TINTS[i].t && dt < DAY_TINTS[i + 1].t) { tint = DAY_TINTS[i].c; break; }
    }
    if (tint) { g.fillStyle = tint; g.fillRect(p.x - 700, p.y - 400, 1400, 800); }
    return { camX: p.x, camY: p.y };
  }
  const WOLF_RADIUS = 15;

  function drawMinimap(st) {
    const mw = 210, mh = 152, mx = VIEW.width - mw - 16, my = 16;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const s = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.save(); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(10,16,10,0.78)'; ctx.fillRect(mx - 6, my - 6, mw + 12, mh + 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.strokeRect(mx - 6, my - 6, mw + 12, mh + 26);
    const sx = (x) => mx + (x / WORLD.width) * mw;
    const sy = (y) => my + (y / WORLD.height) * mh;
    ctx.fillStyle = '#7fae5a'; ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = PALETTE.lake; ctx.beginPath(); ctx.ellipse(sx(2480), sy(820), 33, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.snow; ctx.fillRect(sx(2620), my, mw - (sx(2620) - mx), 40);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); QUEST.forEach((q, i) => { if (i === 0) ctx.moveTo(sx(q.x), sy(q.y)); else ctx.lineTo(sx(q.x), sy(q.y)); }); ctx.stroke(); ctx.setLineDash([]);
    QUEST.forEach((q, i) => { ctx.fillStyle = i < st.questStep ? '#7fc94c' : PALETTE.ember; ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), 4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx(st.player.x), sy(st.player.y), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.stroke();
    text('EMBERVALE — MAP', mx, my + mh + 16, 13, PALETTE.text, 'left', 'bold');
    ctx.restore();
  }

  function drawHud(st, interactLabel) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const s = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.save(); ctx.scale(s, s);
    bar(16, 16, 220, 18, st.player.hp / PLAYER.maxHp, PALETTE.hp);
    text(`Health ${Math.ceil(st.player.hp)}`, 20, 30, 13, '#fff');
    bar(16, 40, 220, 12, st.player.stamina / PLAYER.maxStamina, PALETTE.stamina);
    text(`Stamina ${Math.ceil(st.player.stamina)}`, 20, 50, 12, '#fff');
    const step = QUEST[Math.min(st.questStep, QUEST.length - 1)];
    text(`Quest ${Math.min(st.questStep + 1, QUEST.length)} / ${QUEST.length}: ${step.name}`, 16, 84, 16, PALETTE.gold, 'left', 'bold');
    text(`${step.place}  •  Embers ${st.embers} / 6  •  Coins ${st.coins}  •  Herbs ${st.herbs}`, 16, 106, 14, PALETTE.text);
    text(st.player.mounted ? 'Riding — Shift to gallop, E to dismount' : 'WASD / arrows to walk • Click to move • Shift to sprint • E to interact • P pause • M sound', 16, VIEW.height - 18, 13, PALETTE.muted);
    if (interactLabel) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(VIEW.width / 2 - 170, VIEW.height - 64, 340, 30);
      text(`[E] ${interactLabel}`, VIEW.width / 2, VIEW.height - 43, 15, PALETTE.gold, 'center', 'bold');
    }
    if (st.message) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(16, 128, Math.min(640, 20 + st.message.length * 7.5), 30);
      text(st.message, 28, 149, 14, '#fff');
    }
    if (st.talk) {
      ctx.fillStyle = PALETTE.panel; ctx.fillRect(280, VIEW.height - 190, 720, 110);
      ctx.strokeStyle = PALETTE.gold; ctx.strokeRect(280, VIEW.height - 190, 720, 110);
      text(st.talk.name, 300, VIEW.height - 158, 16, PALETTE.gold, 'left', 'bold');
      text(st.talk.line, 300, VIEW.height - 128, 15, PALETTE.text);
      text('Press E again or walk away to continue.', 300, VIEW.height - 100, 12, PALETTE.muted);
    }
    ctx.restore();
    drawMinimap(st);
  }

  function panel(title, lines, prompt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const s = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.save(); ctx.scale(s, s);
    ctx.fillStyle = PALETTE.panel; ctx.fillRect(290, 130, 700, 150 + lines.length * 30);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.strokeRect(290, 130, 700, 150 + lines.length * 30);
    text(title, VIEW.width / 2, 200, 44, PALETTE.gold, 'center', 'bold');
    lines.forEach((ln, i) => text(ln, VIEW.width / 2, 250 + i * 30, 18, PALETTE.text, 'center'));
    text(prompt, VIEW.width / 2, 240 + lines.length * 30, 18, PALETTE.gold, 'center', 'bold');
    ctx.restore();
  }

  function draw(state, screen, best, interactLabel, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#11141b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (screen === SCREEN_TITLE) {
      // Wide establishing view: camera over the village and the route.
      const g = ctx;
      computeView(1500, 1150, 0.62);
      g.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
      g.drawImage(terrain, 0, 0);
      drawRoute(g, state.questStep);
      panel('EMBERVALE', ['The Lantern Route', 'An original open world: village, pinewood, mirror lake,', 'sunken ruins, snowfield — cross it on foot or on horseback.', 'Light all 6 embers and the Southlight Beacon.'], 'Press Space or click to begin');
      return;
    }
    drawWorld(ctx, state, t);
    drawHud(state, interactLabel);
    if (screen === SCREEN_PAUSED) panel('Paused', ['The vale waits for you.'], 'Press P to resume');
    else if (screen === SCREEN_OVER) panel('You fell', [`Embers lit: ${state.embers} of 6`, `Coins: ${state.coins}`], 'Press Space to try again from the village');
    else if (screen === SCREEN_WIN) panel('THE VALE IS LIT', [`All 6 embers lit. The Southlight Beacon burns again.`, `Time: ${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')}   Coins: ${state.coins}`, `Best embers: ${best}`], 'Press Space to play again');
  }

  return { draw };
}
