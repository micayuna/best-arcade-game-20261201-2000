// Tide Rush — deterministic screenshot scenes (?shot=start|play|wave|over
// plus &seed=N). Each scene is built from a seeded RNG at a fixed time,
// so the same URL always renders the same frame.

import { VIEW_W, VIEW_H, MAX_LIVES } from './config.js';
import { createWorld } from './world.js';

export function shotFromURL() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  const seedRaw = parseInt(q.get('seed') || '7', 10);
  return { shot: shot || null, seed: Number.isFinite(seedRaw) ? seedRaw : 7 };
}

function pearl(world, x, y, golden) {
  world.pearls.push({
    x, y, baseY: y, phase: world.rng() * 6.28,
    golden: !!golden, r: golden ? 13 : 9, bob: 0,
  });
}

function mine(world, x, y) {
  world.mines.push({ x, y, r: 20, phase: world.rng() * 6.28, speed: 60, nearCounted: true });
}

function eel(world, x, baseY, amp) {
  const e = {
    x, baseY, y: baseY, amp, freq: 1.9, phase: world.rng() * 6.28,
    speed: 130, nearCounted: true, segments: [],
  };
  for (let s = 0; s < 6; s++) {
    e.segments.push({
      x: x - s * 13,
      y: baseY + Math.sin(12.5 * e.freq + e.phase - s * 0.55) * amp,
      r: 15 - s * 1.6,
    });
  }
  e.y = e.segments[0].y;
  world.eels.push(e);
}

function jelly(world, x, baseY) {
  world.jellies.push({
    x, baseY, y: baseY, amp: 22, freq: 1.1, phase: world.rng() * 6.28,
    speed: 48, nearCounted: true,
  });
}

function sparkle(world, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const v = 40 + world.rng() * 140;
    world.particles.push({
      x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.6 + world.rng() * 0.4, maxLife: 1,
      size: 2 + world.rng() * 4, color, kind: 'spark',
    });
  }
}

function scenePlay(world) {
  world.state = 'play';
  world.wave = 3;
  world.score = 1250;
  world.lives = 3;
  world.combo = 5;
  world.comboTimer = 1.8;
  world.bestCombo = 5;
  world.collected = 34;
  world.nearMisses = 6;
  world.banner = 'WAVE 3 — MAKIN CEPAT!';
  world.bannerTimer = 1.2;
  world.player.x = 300;
  world.player.y = 238;
  world.player.angle = -0.08;
  world.player.flap = 3.1;
  world.shield = true;
  // A dense pearl arc the manta is swimming into.
  pearl(world, 430, 200, false);
  pearl(world, 470, 176, false);
  pearl(world, 512, 164, false);
  pearl(world, 556, 170, false);
  pearl(world, 596, 192, false);
  pearl(world, 636, 220, false);
  pearl(world, 760, 178, true);
  pearl(world, 700, 320, false);
  pearl(world, 760, 340, false);
  pearl(world, 820, 322, false);
  pearl(world, 880, 300, false);
  pearl(world, 960, 150, false);
  pearl(world, 1010, 190, false);
  pearl(world, 1060, 240, false);
  pearl(world, 240, 120, false);
  pearl(world, 180, 380, false);
  // Hazards closing in from the right.
  mine(world, 700, 120);
  mine(world, 880, 240);
  mine(world, 1020, 380);
  mine(world, 1150, 150);
  eel(world, 980, 300, 48);
  eel(world, 1180, 200, 40);
  eel(world, 640, 380, 36);
  jelly(world, 830, 90);
  jelly(world, 1120, 300);
  world.powerups.push({ x: 560, y: 330, baseY: 330, phase: 1.2, kind: 'shield', r: 16 });
  world.powerups.push({ x: 1220, y: 90, baseY: 90, phase: 2.4, kind: 'heart', r: 16 });
  sparkle(world, 430, 200, '#9fdcff', 10);
  sparkle(world, 760, 178, '#ffd94d', 12);
  sparkle(world, 300, 238, '#39c6ff', 8);
  world.floats.push({ x: 520, y: 150, text: 'NEAR MISS +5', color: '#ff9d2e', life: 0.9, maxLife: 1.1 });
  world.floats.push({ x: 760, y: 140, text: 'MUTIARA EMAS +250', color: '#ffd94d', life: 1.0, maxLife: 1.1 });
}

function sceneWave(world) {
  world.state = 'play';
  world.wave = 7;
  world.score = 4860;
  world.lives = 2;
  world.combo = 7;
  world.comboTimer = 2.1;
  world.bestCombo = 8;
  world.collected = 96;
  world.nearMisses = 18;
  world.banner = 'WAVE 7 — ARUS DERAS!';
  world.bannerTimer = 1.6;
  world.dashTimer = 0.08;
  world.dashDir = { x: 1, y: -0.2 };
  world.player.x = 340;
  world.player.y = 250;
  world.player.angle = -0.14;
  world.player.flap = 5.4;
  // A thick pearl trail through a minefield.
  for (let i = 0; i < 8; i++) pearl(world, 460 + i * 46, 250 + Math.sin(i * 0.9) * 46, i === 4);
  pearl(world, 940, 120, false);
  pearl(world, 990, 150, false);
  pearl(world, 1040, 120, false);
  pearl(world, 180, 140, false);
  pearl(world, 240, 380, false);
  pearl(world, 1180, 400, false);
  mine(world, 620, 130);
  mine(world, 760, 330);
  mine(world, 900, 180);
  mine(world, 1040, 300);
  mine(world, 1160, 130);
  mine(world, 560, 400);
  mine(world, 1220, 240);
  eel(world, 820, 240, 56);
  eel(world, 1020, 380, 44);
  eel(world, 1140, 90, 40);
  eel(world, 700, 90, 36);
  eel(world, 1240, 330, 42);
  jelly(world, 950, 250);
  jelly(world, 1080, 160);
  jelly(world, 660, 180);
  world.powerups.push({ x: 880, y: 420, baseY: 420, phase: 0.6, kind: 'heart', r: 16 });
  sparkle(world, 340, 250, '#39c6ff', 14);
  sparkle(world, 650, 250, '#9fdcff', 10);
  sparkle(world, 900, 180, '#ff4d6d', 8);
  world.floats.push({ x: 560, y: 200, text: 'RUSH x2!', color: '#4dffc3', life: 1.0, maxLife: 1.1 });
  world.floats.push({ x: 820, y: 200, text: 'NEAR MISS +5', color: '#ff9d2e', life: 0.9, maxLife: 1.1 });
  world.floats.push({ x: 1020, y: 340, text: '+350  x7', color: '#4dffc3', life: 0.95, maxLife: 1.1 });
}

function sceneOver(world) {
  world.state = 'over';
  world.wave = 5;
  world.score = 3420;
  world.best = 4860;
  world.lives = 0;
  world.combo = 0;
  world.bestCombo = 6;
  world.collected = 48;
  world.nearMisses = 7;
  world.deathCause = 'BELUT LISTRIK!';
  world.player.x = 420;
  world.player.y = 300;
  world.player.angle = 0.6;
  world.player.dead = true;
  world.pearls = [];
  pearl(world, 700, 150, false);
  pearl(world, 760, 190, false);
  pearl(world, 900, 320, true);
  mine(world, 980, 140);
  mine(world, 1120, 340);
  eel(world, 560, 300, 44);
  eel(world, 900, 200, 40);
  jelly(world, 780, 380);
  sparkle(world, 420, 300, '#ff4d6d', 22);
  sparkle(world, 420, 300, '#ff9d2e', 14);
  world.floats.push({ x: 560, y: 260, text: 'BELUT LISTRIK!', color: '#ff4d6d', life: 0.9, maxLife: 1.1 });
}

export function buildShotWorld(shot, seed) {
  const world = createWorld(seed);
  // Fixed clock: every shot renders the same pose.
  world.time = 12.5;
  world.lives = MAX_LIVES;
  if (shot === 'play') {
    scenePlay(world);
  } else if (shot === 'wave') {
    sceneWave(world);
  } else if (shot === 'over') {
    sceneOver(world);
  } else {
    // 'start' (and any unknown value): the title screen over a calm reef.
    world.state = 'start';
    world.player.x = 300;
    world.player.y = 240;
    world.player.flap = 2.2;
  }
  return world;
}
