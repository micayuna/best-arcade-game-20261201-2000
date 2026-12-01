// Tide Rush — keyboard + mouse input. One job: turn browser events into
// a clean per-frame view (held keys, edge-triggered presses, mouse target).

import { VIEW_W, VIEW_H } from './config.js';

const PREVENT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false, clicked: false, movedAt: 0 };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = VIEW_W / Math.max(1, rect.width);
    const sy = VIEW_H / Math.max(1, rect.height);
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  }

  window.addEventListener('keydown', (e) => {
    if (PREVENT.has(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => { held.delete(e.code); });
  window.addEventListener('blur', () => { held.clear(); });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.movedAt = performance.now();
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
    mouse.movedAt = performance.now();
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  function axis() {
    let x = 0;
    let y = 0;
    if (held.has('ArrowLeft') || held.has('KeyA')) x -= 1;
    if (held.has('ArrowRight') || held.has('KeyD')) x += 1;
    if (held.has('ArrowUp') || held.has('KeyW')) y -= 1;
    if (held.has('ArrowDown') || held.has('KeyS')) y += 1;
    if (x !== 0 && y !== 0) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  return {
    mouse,
    axis,
    consume(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    consumeClick() {
      if (mouse.clicked) { mouse.clicked = false; return true; }
      return false;
    },
    consumeStart() {
      // Space, Enter, or a click starts the game.
      if (pressed.has('Space') || pressed.has('Enter')) {
        pressed.delete('Space');
        pressed.delete('Enter');
        return true;
      }
      return this.consumeClick();
    },
    consumeRestart() {
      // R, Space, Enter, or a click restarts instantly after game over.
      if (pressed.has('KeyR') || pressed.has('Space') || pressed.has('Enter')) {
        pressed.delete('KeyR');
        pressed.delete('Space');
        pressed.delete('Enter');
        return true;
      }
      return this.consumeClick();
    },
    endFrame() { pressed.clear(); },
  };
}
