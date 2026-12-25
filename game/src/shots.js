// Deterministic screenshot scenes behind ?shot=start|play|ride|end (with
// &seed=1). Each one sets the real world to a genuine game state — no mock
// frames — then the renderer paints it twice and sets window.__shotReady.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

// Walk the player toward a point for up to `seconds`, in fixed steps.
function walkTo(world, x, y, seconds) {
  const st = world.state;
  for (let i = 0; i < seconds / STEP; i += 1) {
    const dx = x - st.player.x, dy = y - st.player.y;
    const d = Math.hypot(dx, dy);
    if (d < 10) break;
    world.step(STEP, { x: dx / d, y: dy / d, sprint: false }, null);
  }
}

export function stageShot(name, world) {
  const st = world.state;
  world.reset();
  if (name === 'play') {
    // Mid-quest on foot by Mirror Lake: 3 embers lit, heading for the ruins.
    st.questStep = 4; st.embers = 4; st.coins = 30;
    st.player.x = 2180; st.player.y = 1200; st.player.dirX = 0.7; st.player.dirY = -0.7;
    st.wolves[0].x = 2350; st.wolves[0].y = 1300;
    st.dayTime = 0.35;
    return { screen: SCREEN_PLAY, best: 4 };
  }
  if (name === 'ride') {
    // On horseback, crossing the Old Stone Bridge toward the lake.
    st.questStep = 3; st.embers = 3; st.coins = 45;
    st.player.x = 2030; st.player.y = 1080; st.player.dirX = 1; st.player.dirY = 0;
    st.player.mounted = true; st.horse.mounted = true;
    st.horse.x = 2030; st.horse.y = 1086;
    st.dayTime = 0.55;
    walkTo(world, 2150, 1080, 0.5);
    return { screen: SCREEN_PLAY, best: 3 };
  }
  if (name === 'end') {
    // Victory: all embers lit, beacon burning at Southlight Lighthouse.
    st.questStep = 7; st.embers = 6; st.coins = 75; st.elapsed = 642;
    st.player.x = 1820; st.player.y = 2260; st.player.dirX = 0; st.player.dirY = -1;
    st.won = true; st.dayTime = 0.78;
    return { screen: SCREEN_WIN, best: 6 };
  }
  // start: title over the village, the route visible behind the panel.
  st.player.x = 560; st.player.y = 1330;
  st.dayTime = 0.3;
  return { screen: SCREEN_TITLE, best: 0 };
}
export { SCREEN_OVER };
