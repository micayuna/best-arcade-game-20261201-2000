// Tide Rush — all tuning numbers in one place.
// The game balances on these: speeds, scores, wave growth, timers.

export const VIEW_W = 1280;
export const VIEW_H = 480;

export const PLAYER_START_X = 200;
export const PLAYER_START_Y = 240;
export const PLAYER_RADIUS = 26;
export const PLAYER_SPEED = 360;
export const PLAYER_ACCEL = 2600;
export const PLAYER_FRICTION = 4.5;
export const DASH_SPEED = 980;
export const DASH_TIME = 0.16;
export const DASH_COOLDOWN = 1.1;
export const DASH_INVULN = 0.35;

export const MAX_LIVES = 3;
export const INVULN_TIME = 2.0;
export const COMBO_WINDOW = 2.5;
export const COMBO_MAX = 8;
export const WAVE_TIME = 26;

export const PEARL_SCORE = 10;
export const GOLDEN_SCORE = 50;
export const NEAR_MISS_SCORE = 5;
export const NEAR_MISS_DIST = 66;
export const WAVE_CLEAR_SCORE = 100;
export const DASH_COLLECT_BONUS = 2;

export const COLORS = {
  deepTop: '#04122e',
  deepMid: '#072a4d',
  deepBottom: '#03101f',
  reefFar: '#06283d',
  sand: '#0a2e3d',
  pearl: '#eaf6ff',
  pearlCore: '#9fdcff',
  gold: '#ffd94d',
  goldCore: '#ff9d2e',
  mine: '#ff4d6d',
  mineCore: '#7a0e22',
  eel: '#c86bff',
  eelBelly: '#7b2ff7',
  jelly: '#ff7ad9',
  shield: '#4dffc3',
  heart: '#ff5d7a',
  text: '#eaf6ff',
  dim: '#8fb8d8',
  danger: '#ff4d6d',
};

// How each wave escalates: faster scroll, denser spawns, quicker eels.
export function waveParams(wave) {
  const w = Math.max(1, wave);
  return {
    pearlEvery: Math.max(0.45, 1.15 - w * 0.07),
    pearlBurst: Math.min(3 + Math.floor(w / 2), 6),
    mineEvery: Math.max(1.1, 3.4 - w * 0.28),
    eelEvery: Math.max(1.6, 5.2 - w * 0.4),
    jellyEvery: Math.max(2.2, 6.0 - w * 0.35),
    powerEvery: 14,
    scroll: 46 + w * 9,
    eelSpeed: 120 + w * 14,
    mineSpeed: 55 + w * 6,
    jellySpeed: 42 + w * 5,
  };
}
