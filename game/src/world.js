// Tide Rush — the simulation: player, pearls, mines, eels, jellies,
// waves, combo scoring, particles. No drawing here; render.js draws.

import {
  VIEW_W, VIEW_H,
  PLAYER_START_X, PLAYER_START_Y, PLAYER_RADIUS, PLAYER_SPEED, PLAYER_ACCEL,
  PLAYER_FRICTION, DASH_SPEED, DASH_TIME, DASH_COOLDOWN, DASH_INVULN,
  MAX_LIVES, INVULN_TIME, COMBO_WINDOW, COMBO_MAX, WAVE_TIME,
  PEARL_SCORE, GOLDEN_SCORE, NEAR_MISS_SCORE, NEAR_MISS_DIST,
  WAVE_CLEAR_SCORE, DASH_COLLECT_BONUS, waveParams,
} from './config.js';

// Seeded RNG (mulberry32): deterministic scenes for ?shot= states.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeReef(rng) {
  const far = [];
  for (let x = 0; x <= VIEW_W; x += 64) far.push({ x, h: 30 + rng() * 55 });
  const coralColors = ['#0e5f7a', '#127a8c', '#0d6b5e', '#155e8a', '#0a4d6e'];
  const kinds = ['tube', 'fan', 'branch'];
  const corals = [];
  for (let i = 0; i < 16; i++) {
    corals.push({
      x: 20 + rng() * (VIEW_W - 40),
      h: 26 + rng() * 70,
      w: 14 + rng() * 26,
      color: coralColors[Math.floor(rng() * coralColors.length)],
      kind: kinds[Math.floor(rng() * kinds.length)],
    });
  }
  return { far, corals };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const world = {
    seed,
    rng,
    time: 0,
    state: 'start',
    score: 0,
    best: 0,
    lives: MAX_LIVES,
    wave: 1,
    waveTimer: WAVE_TIME,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    collected: 0,
    nearMisses: 0,
    shield: false,
    deathCause: '',
    banner: '',
    bannerTimer: 0,
    shake: 0,
    invuln: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: { x: 1, y: 0 },
    player: {
      x: PLAYER_START_X, y: PLAYER_START_Y, vx: 0, vy: 0,
      angle: 0, flap: 0, dead: false,
    },
    pearls: [],
    mines: [],
    eels: [],
    jellies: [],
    powerups: [],
    particles: [],
    floats: [],
    bubbles: [],
    reef: makeReef(rng),
    pearlTimer: 0.6,
    mineTimer: 2.5,
    eelTimer: 4.0,
    jellyTimer: 5.0,
    powerTimer: 9.0,
    bubbleTimer: 0.2,
    powerKind: 0,
  };
  // A calm backdrop for the title screen.
  for (let i = 0; i < 5; i++) {
    world.pearls.push({
      x: 420 + i * 90, y: 150 + (i % 2) * 90, baseY: 150 + (i % 2) * 90,
      phase: rng() * 6.28, golden: false, r: 9, bob: 0,
    });
  }
  world.mines.push({ x: 980, y: 120, r: 20, phase: rng() * 6.28, nearCounted: true });
  world.mines.push({ x: 1120, y: 360, r: 20, phase: rng() * 6.28, nearCounted: true });
  world.eels.push({
    x: 900, baseY: 250, y: 250, amp: 46, freq: 1.9, phase: rng() * 6.28,
    speed: 120, nearCounted: true, segments: [],
  });
  for (let i = 0; i < 8; i++) {
    world.bubbles.push({ x: rng() * VIEW_W, y: rng() * VIEW_H, r: 2 + rng() * 5, speed: 18 + rng() * 30, wobble: rng() * 6.28 });
  }
  return world;
}

export function startGame(world, audio) {
  world.state = 'play';
  world.score = 0;
  world.lives = MAX_LIVES;
  world.wave = 1;
  world.waveTimer = WAVE_TIME;
  world.combo = 0;
  world.comboTimer = 0;
  world.bestCombo = 0;
  world.collected = 0;
  world.nearMisses = 0;
  world.shield = false;
  world.deathCause = '';
  world.banner = 'WAVE 1 — ARUS TENANG';
  world.bannerTimer = 2.2;
  world.shake = 0;
  world.invuln = 0;
  world.dashTimer = 0;
  world.dashCooldown = 0;
  world.player.x = PLAYER_START_X;
  world.player.y = PLAYER_START_Y;
  world.player.vx = 0;
  world.player.vy = 0;
  world.player.angle = 0;
  world.player.dead = false;
  world.pearls = [];
  world.mines = [];
  world.eels = [];
  world.jellies = [];
  world.powerups = [];
  world.particles = [];
  world.floats = [];
  world.pearlTimer = 0.4;
  world.mineTimer = 2.2;
  world.eelTimer = 3.5;
  world.jellyTimer = 5.0;
  world.powerTimer = 9.0;
  if (audio) audio.waveStart();
  spawnPearlBurst(world, 3);
}

function spawnPearlBurst(world, count) {
  const p = waveParams(world.wave);
  const n = count || p.pearlBurst;
  const baseY = 70 + world.rng() * (VIEW_H - 140);
  for (let i = 0; i < n; i++) {
    const golden = world.rng() < 0.06;
    world.pearls.push({
      x: VIEW_W + 24 + i * 30,
      y: baseY + Math.sin(i * 0.9) * 34,
      baseY: baseY + Math.sin(i * 0.9) * 34,
      phase: world.rng() * 6.28,
      golden,
      r: golden ? 13 : 9,
      bob: 0,
    });
  }
}

function spawnMine(world) {
  const p = waveParams(world.wave);
  world.mines.push({
    x: VIEW_W + 30,
    y: 70 + world.rng() * (VIEW_H - 140),
    r: 20,
    phase: world.rng() * 6.28,
    speed: p.mineSpeed,
    nearCounted: false,
  });
}

function spawnEel(world) {
  const p = waveParams(world.wave);
  world.eels.push({
    x: VIEW_W + 50,
    baseY: 90 + world.rng() * (VIEW_H - 180),
    y: 0,
    amp: 40 + world.rng() * 34,
    freq: 1.6 + world.rng() * 0.9,
    phase: world.rng() * 6.28,
    speed: p.eelSpeed,
    nearCounted: false,
    segments: [],
  });
}

function spawnJelly(world) {
  const p = waveParams(world.wave);
  world.jellies.push({
    x: VIEW_W + 30,
    baseY: 80 + world.rng() * (VIEW_H - 160),
    y: 0,
    amp: 18 + world.rng() * 16,
    freq: 0.9 + world.rng() * 0.6,
    phase: world.rng() * 6.28,
    speed: p.jellySpeed,
    nearCounted: false,
  });
}

function spawnPowerup(world) {
  const kinds = ['shield', 'heart'];
  const kind = kinds[world.powerKind % kinds.length];
  world.powerKind++;
  const y = 90 + world.rng() * (VIEW_H - 180);
  world.powerups.push({
    x: VIEW_W + 30,
    y,
    baseY: y,
    phase: world.rng() * 6.28,
    kind,
    r: 16,
  });
}

function burst(world, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const v = speed * (0.4 + world.rng() * 0.8);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.5 + world.rng() * 0.5, maxLife: 1,
      size: 2 + world.rng() * 4, color, kind: 'spark',
    });
  }
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color: color || '#eaf6ff', life: 1.1, maxLife: 1.1 });
}

function comboMultiplier(world) {
  return Math.max(1, Math.min(world.combo, COMBO_MAX));
}

function collectPearl(world, pearl, audio) {
  world.combo += 1;
  world.comboTimer = COMBO_WINDOW;
  if (world.combo > world.bestCombo) world.bestCombo = world.combo;
  const mult = comboMultiplier(world);
  const dashBonus = world.dashTimer > 0 ? DASH_COLLECT_BONUS : 1;
  const value = (pearl.golden ? GOLDEN_SCORE : PEARL_SCORE) * mult * dashBonus;
  world.score += value;
  world.collected += 1;
  burst(world, pearl.x, pearl.y, pearl.golden ? '#ffd94d' : '#9fdcff', pearl.golden ? 14 : 8, 160);
  if (pearl.golden) {
    addFloat(world, pearl.x, pearl.y - 18, 'MUTIARA EMAS +' + value, '#ffd94d');
    if (audio) audio.golden();
  } else {
    if (world.combo >= 3) addFloat(world, pearl.x, pearl.y - 18, '+' + value + '  x' + mult, '#4dffc3');
    if (audio) audio.collect(world.combo);
  }
}

function awardNearMiss(world, x, y, audio) {
  world.score += NEAR_MISS_SCORE;
  world.nearMisses += 1;
  addFloat(world, x, y - 24, 'NEAR MISS +' + NEAR_MISS_SCORE, '#ff9d2e');
  burst(world, x, y, '#ff9d2e', 5, 90);
  if (audio) audio.nearMiss();
}

function loseLife(world, cause, x, y, audio) {
  if (world.state !== 'play') return;
  if (world.invuln > 0 || world.dashTimer > 0) return;
  if (world.shield) {
    world.shield = false;
    world.invuln = 1.0;
    addFloat(world, world.player.x, world.player.y - 40, 'PERISAI MENAHAN!', '#4dffc3');
    burst(world, world.player.x, world.player.y, '#4dffc3', 18, 220);
    if (audio) audio.powerup();
    return;
  }
  world.lives -= 1;
  world.deathCause = cause;
  world.shake = 14;
  world.combo = 0;
  world.comboTimer = 0;
  burst(world, x, y, '#ff4d6d', 22, 260);
  if (audio) audio.hit();
  if (world.lives <= 0) {
    world.state = 'over';
    world.player.dead = true;
    if (world.score > world.best) world.best = world.score;
    burst(world, world.player.x, world.player.y, '#ff9d2e', 30, 320);
    if (audio) audio.gameOver();
  } else {
    world.invuln = INVULN_TIME;
  }
}

function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function updatePlayer(world, input, dt, audio) {
  const pl = world.player;
  const a = input.axis();
  if (world.dashTimer > 0) {
    world.dashTimer -= dt;
    pl.vx = world.dashDir.x * DASH_SPEED;
    pl.vy = world.dashDir.y * DASH_SPEED;
    world.particles.push({
      x: pl.x - world.dashDir.x * 30, y: pl.y - world.dashDir.y * 30,
      vx: -world.dashDir.x * 60, vy: -world.dashDir.y * 60,
      life: 0.35, maxLife: 0.35, size: 5, color: '#39c6ff', kind: 'spark',
    });
  } else if (a.x !== 0 || a.y !== 0) {
    pl.vx += a.x * PLAYER_ACCEL * dt;
    pl.vy += a.y * PLAYER_ACCEL * dt;
    const sp = Math.sqrt(pl.vx * pl.vx + pl.vy * pl.vy);
    if (sp > PLAYER_SPEED) {
      pl.vx = (pl.vx / sp) * PLAYER_SPEED;
      pl.vy = (pl.vy / sp) * PLAYER_SPEED;
    }
  } else if (performance.now() - input.mouse.movedAt < 1500) {
    // Mouse steers the manta toward the pointer.
    const dx = input.mouse.x - pl.x;
    const dy = input.mouse.y - pl.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 14) {
      pl.vx += (dx / d) * PLAYER_ACCEL * 0.8 * dt;
      pl.vy += (dy / d) * PLAYER_ACCEL * 0.8 * dt;
      const sp = Math.sqrt(pl.vx * pl.vx + pl.vy * pl.vy);
      if (sp > PLAYER_SPEED) {
        pl.vx = (pl.vx / sp) * PLAYER_SPEED;
        pl.vy = (pl.vy / sp) * PLAYER_SPEED;
      }
    } else {
      pl.vx *= Math.max(0, 1 - PLAYER_FRICTION * dt);
      pl.vy *= Math.max(0, 1 - PLAYER_FRICTION * dt);
    }
  } else {
    pl.vx *= Math.max(0, 1 - PLAYER_FRICTION * dt);
    pl.vy *= Math.max(0, 1 - PLAYER_FRICTION * dt);
  }

  // Dash on Space: a burst of speed and a blink of invulnerability.
  if (input.consume('Space') && world.dashCooldown <= 0 && world.dashTimer <= 0) {
    let dx = a.x;
    let dy = a.y;
    if (dx === 0 && dy === 0) {
      dx = input.mouse.x - pl.x;
      dy = input.mouse.y - pl.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 4) { dx /= d; dy /= d; } else { dx = 1; dy = 0; }
    } else {
      const d = Math.sqrt(dx * dx + dy * dy);
      dx /= d;
      dy /= d;
    }
    world.dashDir.x = dx;
    world.dashDir.y = dy;
    world.dashTimer = DASH_TIME;
    world.dashCooldown = DASH_COOLDOWN;
    world.invuln = Math.max(world.invuln, DASH_INVULN);
    if (audio) audio.dash();
  }

  pl.x += pl.vx * dt;
  pl.y += pl.vy * dt;
  pl.x = Math.max(40, Math.min(VIEW_W - 40, pl.x));
  pl.y = Math.max(40, Math.min(VIEW_H - 46, pl.y));
  const targetAngle = Math.max(-0.45, Math.min(0.45, pl.vy / 700));
  pl.angle += (targetAngle - pl.angle) * Math.min(1, dt * 10);
  pl.flap += dt * (Math.abs(pl.vx) + Math.abs(pl.vy) > 60 ? 14 : 6);
}

function updatePlay(world, input, dt, audio) {
  const p = waveParams(world.wave);

  updatePlayer(world, input, dt, audio);

  // Wave clock: survive the timer and the next wave rolls in.
  world.waveTimer -= dt;
  if (world.waveTimer <= 0) {
    world.wave += 1;
    world.waveTimer = WAVE_TIME;
    world.score += WAVE_CLEAR_SCORE;
    world.banner = 'WAVE ' + world.wave + (world.wave >= 5 ? ' — ARUS DERAS!' : ' — MAKIN CEPAT!');
    world.bannerTimer = 2.2;
    addFloat(world, VIEW_W / 2, 130, 'WAVE CLEAR +' + WAVE_CLEAR_SCORE, '#ffd94d');
    if (audio) audio.waveStart();
  }

  // Spawners.
  world.pearlTimer -= dt;
  if (world.pearlTimer <= 0) {
    spawnPearlBurst(world);
    world.pearlTimer = p.pearlEvery * (0.8 + world.rng() * 0.5);
  }
  world.mineTimer -= dt;
  if (world.mineTimer <= 0) {
    spawnMine(world);
    world.mineTimer = p.mineEvery * (0.8 + world.rng() * 0.5);
  }
  world.eelTimer -= dt;
  if (world.eelTimer <= 0) {
    spawnEel(world);
    world.eelTimer = p.eelEvery * (0.8 + world.rng() * 0.5);
  }
  world.jellyTimer -= dt;
  if (world.jellyTimer <= 0) {
    spawnJelly(world);
    world.jellyTimer = p.jellyEvery * (0.8 + world.rng() * 0.5);
  }
  world.powerTimer -= dt;
  if (world.powerTimer <= 0) {
    spawnPowerup(world);
    world.powerTimer = p.powerEvery;
  }
  world.bubbleTimer -= dt;
  if (world.bubbleTimer <= 0) {
    world.bubbles.push({
      x: world.rng() * VIEW_W, y: VIEW_H + 8,
      r: 2 + world.rng() * 5, speed: 18 + world.rng() * 30, wobble: world.rng() * 6.28,
    });
    world.bubbleTimer = 0.25 + world.rng() * 0.4;
  }

  const pl = world.player;
  const scroll = p.scroll;

  // Pearls drift left and bob; collecting feeds the combo.
  for (let i = world.pearls.length - 1; i >= 0; i--) {
    const pearl = world.pearls[i];
    pearl.x -= scroll * dt;
    pearl.bob += dt * 3;
    pearl.y = pearl.baseY + Math.sin(pearl.bob + pearl.phase) * 7;
    if (pearl.x < -30) { world.pearls.splice(i, 1); continue; }
    if (dist(pl.x, pl.y, pearl.x, pearl.y) < PLAYER_RADIUS + pearl.r + 4) {
      collectPearl(world, pearl, audio);
      world.pearls.splice(i, 1);
    }
  }

  // Mines drift left and pulse; a graze pays, a touch costs a life.
  for (let i = world.mines.length - 1; i >= 0; i--) {
    const mine = world.mines[i];
    mine.x -= mine.speed * dt;
    if (mine.x < -40) { world.mines.splice(i, 1); continue; }
    const d = dist(pl.x, pl.y, mine.x, mine.y);
    if (d < PLAYER_RADIUS + mine.r - 6) {
      loseLife(world, 'RANJAU!', mine.x, mine.y, audio);
      world.mines.splice(i, 1);
      continue;
    }
    if (!mine.nearCounted) {
      if (d < NEAR_MISS_DIST && d > PLAYER_RADIUS + mine.r) {
        mine.nearCounted = true;
        awardNearMiss(world, mine.x, mine.y, audio);
      } else if (mine.x < pl.x - 80) {
        mine.nearCounted = true;
      }
    }
  }

  // Electric eels swim in sine waves; their whole body is dangerous.
  for (let i = world.eels.length - 1; i >= 0; i--) {
    const eel = world.eels[i];
    eel.x -= eel.speed * dt;
    eel.y = eel.baseY + Math.sin(world.time * eel.freq + eel.phase) * eel.amp;
    eel.segments = [];
    for (let s = 0; s < 6; s++) {
      eel.segments.push({
        x: eel.x - s * 13,
        y: eel.baseY + Math.sin(world.time * eel.freq + eel.phase - s * 0.55) * eel.amp,
        r: 15 - s * 1.6,
      });
    }
    if (eel.x < -140) { world.eels.splice(i, 1); continue; }
    let hit = false;
    for (const seg of eel.segments) {
      if (dist(pl.x, pl.y, seg.x, seg.y) < PLAYER_RADIUS + seg.r - 8) { hit = true; break; }
    }
    if (hit) {
      loseLife(world, 'BELUT LISTRIK!', eel.x, eel.y, audio);
      world.eels.splice(i, 1);
      continue;
    }
    if (!eel.nearCounted) {
      const d = dist(pl.x, pl.y, eel.x, eel.y);
      if (d < NEAR_MISS_DIST + 20 && d > PLAYER_RADIUS + 20) {
        eel.nearCounted = true;
        awardNearMiss(world, eel.x, eel.y, audio);
      } else if (eel.x < pl.x - 120) {
        eel.nearCounted = true;
      }
    }
  }

  // Jellyfish pulse as they drift; soft-looking, still deadly.
  for (let i = world.jellies.length - 1; i >= 0; i--) {
    const jelly = world.jellies[i];
    jelly.x -= jelly.speed * dt;
    jelly.y = jelly.baseY + Math.sin(world.time * jelly.freq + jelly.phase) * jelly.amp;
    if (jelly.x < -50) { world.jellies.splice(i, 1); continue; }
    const d = dist(pl.x, pl.y, jelly.x, jelly.y);
    if (d < PLAYER_RADIUS + 18) {
      loseLife(world, 'UBUR-UBUR!', jelly.x, jelly.y, audio);
      world.jellies.splice(i, 1);
      continue;
    }
    if (!jelly.nearCounted) {
      if (d < NEAR_MISS_DIST && d > PLAYER_RADIUS + 20) {
        jelly.nearCounted = true;
        awardNearMiss(world, jelly.x, jelly.y, audio);
      } else if (jelly.x < pl.x - 80) {
        jelly.nearCounted = true;
      }
    }
  }

  // Power-ups: a starfish shield blocks one hit, a heart restores a life.
  for (let i = world.powerups.length - 1; i >= 0; i--) {
    const pu = world.powerups[i];
    pu.x -= scroll * 0.7 * dt;
    pu.y = pu.baseY + Math.sin(world.time * 2 + pu.phase) * 8;
    if (pu.x < -30) { world.powerups.splice(i, 1); continue; }
    if (dist(pl.x, pl.y, pu.x, pu.y) < PLAYER_RADIUS + pu.r + 4) {
      if (pu.kind === 'shield') {
        world.shield = true;
        addFloat(world, pu.x, pu.y - 20, 'PERISAI AKTIF!', '#4dffc3');
      } else {
        world.lives = Math.min(MAX_LIVES, world.lives + 1);
        addFloat(world, pu.x, pu.y - 20, '+1 NYAWA!', '#ff5d7a');
      }
      burst(world, pu.x, pu.y, pu.kind === 'shield' ? '#4dffc3' : '#ff5d7a', 12, 180);
      if (audio) audio.powerup();
      world.powerups.splice(i, 1);
    }
  }

  // Combo decays when no pearl is collected in time.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  if (world.invuln > 0) world.invuln -= dt;
  if (world.dashCooldown > 0) world.dashCooldown -= dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 40);
}

function updateAmbient(world, dt) {
  for (let i = world.bubbles.length - 1; i >= 0; i--) {
    const b = world.bubbles[i];
    b.y -= b.speed * dt;
    b.x += Math.sin(world.time * 2 + b.wobble) * 12 * dt;
    if (b.y < -12) world.bubbles.splice(i, 1);
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const pt = world.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.max(0, 1 - 2 * dt);
    pt.vy *= Math.max(0, 1 - 2 * dt);
    pt.life -= dt;
    if (pt.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floats.length - 1; i >= 0; i--) {
    const f = world.floats[i];
    f.y -= 30 * dt;
    f.life -= dt;
    if (f.life <= 0) world.floats.splice(i, 1);
  }
}

export function updateWorld(world, input, dt, audio) {
  world.time += dt;
  if (world.state === 'start') {
    // Idle swim on the title screen.
    world.player.x = PLAYER_START_X + Math.sin(world.time * 0.5) * 10;
    world.player.y = PLAYER_START_Y + Math.sin(world.time * 1.2) * 12;
    world.player.flap += dt * 6;
    world.player.angle = Math.sin(world.time * 0.8) * 0.08;
    updateAmbient(world, dt);
    if (input.consumeStart()) {
      if (audio) { audio.unlock(); audio.click(); }
      startGame(world, audio);
    }
  } else if (world.state === 'play') {
    updatePlay(world, input, dt, audio);
    updateAmbient(world, dt);
    if (audio) audio.musicTick();
  } else if (world.state === 'over') {
    // The manta sinks slowly while the wreckage sparkles.
    world.player.y = Math.min(VIEW_H - 30, world.player.y + 12 * dt);
    world.player.angle += (0.6 - world.player.angle) * Math.min(1, dt * 2);
    updateAmbient(world, dt);
    if (input.consumeRestart()) {
      if (audio) { audio.unlock(); audio.click(); }
      startGame(world, audio);
    }
  }
}
