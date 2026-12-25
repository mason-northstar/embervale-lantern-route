// Keyboard and mouse input. Held keys give a movement vector; one-shot presses
// (confirm, interact, pause, mute) are queued as flags and taken once by the loop.
// A mouse click sets a world move-target; the renderer converts screen to world.
export const ACTION_CONFIRM = 1;
export const ACTION_INTERACT = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);

export function createInput(canvas, toWorld) {
  const keys = new Set();
  let actions = 0;
  let clickTarget = null;

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') { if (!event.repeat) actions |= ACTION_CONFIRM; event.preventDefault(); return; }
    if (event.code === 'KeyE') { if (!event.repeat) actions |= ACTION_INTERACT; return; }
    if (event.code === 'KeyP' || event.code === 'Escape') { if (!event.repeat) actions |= ACTION_PAUSE; return; }
    if (event.code === 'KeyM') { if (!event.repeat) actions |= ACTION_MUTE; return; }
    if (UP.has(event.code) || DOWN.has(event.code) || LEFT.has(event.code) || RIGHT.has(event.code) || event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      keys.add(event.code); event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (event) => {
    actions |= ACTION_CONFIRM;
    if (toWorld) clickTarget = toWorld(event.clientX, event.clientY);
  });

  return {
    vector() {
      const x = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const y = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
      return { x, y, sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') };
    },
    takeActions() { const a = actions; actions = 0; return a; },
    takeClickTarget() { const t = clickTarget; clickTarget = null; return t; },
    clearClick() { clickTarget = null; },
  };
}
