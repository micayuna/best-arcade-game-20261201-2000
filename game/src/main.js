// Tide Rush — boot: canvas, input, audio, world, render loop.
// With ?shot=... in the URL it renders one deterministic frame instead
// of running the loop (used for the entry's screenshots).

import { VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld } from './world.js';
import { drawWorld } from './render.js';
import { shotFromURL, buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const { shot, seed } = shotFromURL();

function unlockAudio() {
  audio.unlock();
}
window.addEventListener('keydown', unlockAudio);
canvas.addEventListener('pointerdown', unlockAudio);

if (shot) {
  // Screenshot mode: one frozen, deterministic frame.
  const world = buildShotWorld(shot, seed);
  drawWorld(ctx, world, world.time);
} else {
  // Live game: a fresh random seed per session.
  const world = createWorld((Date.now() % 2147483647) | 0);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    updateWorld(world, input, dt, audio);
    drawWorld(ctx, world, world.time);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
