// Tide Rush — every pixel is drawn in code: neon reef, manta, pearls,
// mines, eels, jellies, HUD, title and game-over screens. No images.

import {
  VIEW_W, VIEW_H, PLAYER_RADIUS, MAX_LIVES, COMBO_WINDOW, COMBO_MAX,
  DASH_COOLDOWN, COLORS,
} from './config.js';

export function fmt(n) {
  return String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.deepTop);
  g.addColorStop(0.55, COLORS.deepMid);
  g.addColorStop(1, COLORS.deepBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // God rays from the surface.
  ctx.save();
  ctx.globalAlpha = 0.05 + 0.02 * Math.sin(t * 0.7);
  ctx.fillStyle = '#9fdcff';
  for (let i = 0; i < 4; i++) {
    const x0 = 180 + i * 300 + Math.sin(t * 0.3 + i) * 24;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 90, 0);
    ctx.lineTo(x0 + 210, VIEW_H);
    ctx.lineTo(x0 + 60, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Far reef ridge, a dark silhouette.
  ctx.fillStyle = COLORS.reefFar;
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (const pt of world.reef.far) ctx.lineTo(pt.x, VIEW_H - pt.h);
  ctx.lineTo(VIEW_W, VIEW_H - 26);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();

  // Sand strip.
  ctx.fillStyle = COLORS.sand;
  ctx.fillRect(0, VIEW_H - 14, VIEW_W, 14);

  // Near corals: tubes, fans and branches.
  for (const c of world.reef.corals) {
    ctx.fillStyle = c.color;
    ctx.strokeStyle = c.color;
    if (c.kind === 'tube') {
      roundRect(ctx, c.x - c.w / 2, VIEW_H - c.h, c.w, c.h, c.w / 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(c.x, VIEW_H - c.h + 4, c.w / 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.kind === 'fan') {
      ctx.beginPath();
      ctx.moveTo(c.x, VIEW_H);
      ctx.arc(c.x, VIEW_H, c.h, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x, VIEW_H);
      ctx.quadraticCurveTo(c.x - c.w, VIEW_H - c.h * 0.6, c.x - c.w * 0.7, VIEW_H - c.h);
      ctx.moveTo(c.x, VIEW_H - c.h * 0.4);
      ctx.quadraticCurveTo(c.x + c.w, VIEW_H - c.h * 0.7, c.x + c.w * 0.8, VIEW_H - c.h * 0.9);
      ctx.stroke();
    }
  }
}

function drawBubbles(ctx, world) {
  ctx.save();
  for (const b of world.bubbles) {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#bfe9ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawManta(ctx, x, y, angle, flap, alpha, shield) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = '#39c6ff';
  ctx.shadowBlur = 14;
  const w = Math.sin(flap) * 9;
  // Upper wing.
  ctx.fillStyle = '#19b8e6';
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.bezierCurveTo(-24, -36 - w, -58, -32 - w, -74, -8 - w * 0.5);
  ctx.bezierCurveTo(-50, 2, -24, 10, 6, 5);
  ctx.closePath();
  ctx.fill();
  // Lower wing.
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.bezierCurveTo(-24, 36 + w, -58, 32 + w, -74, 8 + w * 0.5);
  ctx.bezierCurveTo(-50, -2, -24, -10, 6, -5);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.shadowBlur = 0;
  const body = ctx.createLinearGradient(0, -12, 0, 12);
  body.addColorStop(0, '#2fd4ff');
  body.addColorStop(1, '#0e7fb8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(4, 0, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly stripe.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.strokeStyle = '#19b8e6';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(-48, 4 + w * 0.4, -66, -2 + w * 0.5);
  ctx.stroke();
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(18, -5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#06283d';
  ctx.beginPath();
  ctx.arc(19, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  // Shield ring.
  if (shield) {
    ctx.strokeStyle = '#4dffc3';
    ctx.lineWidth = 3;
    ctx.globalAlpha = alpha * (0.65 + 0.3 * Math.sin(flap * 2));
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER_RADIUS + 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPearl(ctx, pearl, t) {
  const pulse = 1 + 0.12 * Math.sin(t * 4 + pearl.phase);
  ctx.save();
  ctx.translate(pearl.x, pearl.y);
  ctx.shadowColor = pearl.golden ? COLORS.gold : COLORS.pearlCore;
  ctx.shadowBlur = 12;
  ctx.fillStyle = pearl.golden ? COLORS.gold : COLORS.pearl;
  ctx.beginPath();
  ctx.arc(0, 0, pearl.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = pearl.golden ? COLORS.goldCore : COLORS.pearlCore;
  ctx.beginPath();
  ctx.arc(0, 0, pearl.r * 0.55 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(-pearl.r * 0.3, -pearl.r * 0.3, pearl.r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  if (pearl.golden) {
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -pearl.r - 8);
    ctx.lineTo(0, -pearl.r - 2);
    ctx.moveTo(0, pearl.r + 2);
    ctx.lineTo(0, pearl.r + 8);
    ctx.moveTo(-pearl.r - 8, 0);
    ctx.lineTo(-pearl.r - 2, 0);
    ctx.moveTo(pearl.r + 2, 0);
    ctx.lineTo(pearl.r + 8, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMine(ctx, mine, t) {
  ctx.save();
  ctx.translate(mine.x, mine.y);
  const pulse = 1 + 0.08 * Math.sin(t * 5 + mine.phase);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = COLORS.mineCore;
  // Spikes.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + mine.phase * 0.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.12) * 14, Math.sin(a - 0.12) * 14);
    ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
    ctx.lineTo(Math.cos(a + 0.12) * 14, Math.sin(a + 0.12) * 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowColor = COLORS.mine;
  ctx.shadowBlur = 10;
  ctx.fillStyle = COLORS.mine;
  ctx.beginPath();
  ctx.arc(0, 0, mine.r - 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.mineCore;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  // Blinking fuse light.
  const blink = 0.5 + 0.5 * Math.sin(t * 6 + mine.phase);
  ctx.fillStyle = 'rgba(255,240,120,' + (0.4 + 0.6 * blink) + ')';
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEel(ctx, eel, t) {
  const segs = eel.segments && eel.segments.length > 0 ? eel.segments : [{ x: eel.x, y: eel.y, r: 14 }];
  ctx.save();
  ctx.shadowColor = COLORS.eel;
  ctx.shadowBlur = 10;
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    ctx.fillStyle = i === 0 ? COLORS.eel : COLORS.eelBelly;
    ctx.globalAlpha = i === 0 ? 1 : 0.85;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  // Head: eye and jaw.
  const head = segs[0];
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(head.x + 4, head.y - 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0533';
  ctx.beginPath();
  ctx.arc(head.x + 5, head.y - 5, 2, 0, Math.PI * 2);
  ctx.fill();
  // Electric arcs crackling off the head.
  ctx.strokeStyle = 'rgba(220,180,255,' + (0.5 + 0.4 * Math.sin(t * 13 + eel.phase)) + ')';
  ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    const bx = head.x - 6 - k * 8;
    const by = head.y - 12 + k * 20;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 5, by + 5);
    ctx.lineTo(bx + 2, by + 9);
    ctx.lineTo(bx - 4, by + 15);
    ctx.stroke();
  }
  ctx.restore();
}

function drawJelly(ctx, jelly, t) {
  ctx.save();
  ctx.translate(jelly.x, jelly.y);
  const pulse = 1 + 0.14 * Math.sin(t * 3 + jelly.phase);
  ctx.scale(pulse, 2 - pulse);
  ctx.globalAlpha = 0.9;
  ctx.shadowColor = COLORS.jelly;
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.jelly;
  ctx.beginPath();
  ctx.arc(0, 0, 20, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(-6, -8, 5, 0, Math.PI * 2);
  ctx.fill();
  // Tentacles.
  ctx.strokeStyle = 'rgba(255,122,217,0.8)';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(t * 4 + jelly.phase + i) * 5;
    ctx.beginPath();
    ctx.moveTo(i * 7, 0);
    ctx.quadraticCurveTo(i * 7 + sway, 16, i * 7 - sway, 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPowerup(ctx, pu, t) {
  ctx.save();
  ctx.translate(pu.x, pu.y);
  ctx.shadowBlur = 12;
  if (pu.kind === 'shield') {
    ctx.shadowColor = COLORS.shield;
    ctx.fillStyle = COLORS.shield;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + Math.sin(t + pu.phase) * 0.15;
      const r = i % 2 === 0 ? 17 : 8;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#06283d';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.shadowColor = COLORS.heart;
    ctx.fillStyle = COLORS.heart;
    const s = 1 + 0.1 * Math.sin(t * 5 + pu.phase);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-18, -2, -12, -16, 0, -7);
    ctx.bezierCurveTo(12, -16, 18, -2, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  ctx.save();
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size * (pt.life / pt.maxLife), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloats(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px system-ui, sans-serif';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life / (f.maxLife * 0.6)));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

function drawHUD(ctx, world) {
  // Top strip.
  ctx.fillStyle = 'rgba(2,16,32,0.55)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = 'rgba(159,220,255,0.35)';
  ctx.fillRect(0, 56, VIEW_W, 2);

  // Lives, top-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('NYAWA', 24, 20);
  ctx.font = '22px system-ui, sans-serif';
  for (let i = 0; i < MAX_LIVES; i++) {
    ctx.fillStyle = i < world.lives ? COLORS.heart : 'rgba(143,184,216,0.3)';
    ctx.fillText('♥', 24 + i * 28, 46);
  }

  // Score, top-center.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('SKOR', VIEW_W / 2, 20);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(fmt(world.score), VIEW_W / 2, 48);
  // Combo under the score.
  if (world.combo >= 2) {
    const mult = Math.min(world.combo, COMBO_MAX);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('KOMBO x' + mult, VIEW_W / 2, 76);
    ctx.fillStyle = 'rgba(255,217,77,0.3)';
    ctx.fillRect(VIEW_W / 2 - 55, 82, 110, 5);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(VIEW_W / 2 - 55, 82, 110 * Math.max(0, world.comboTimer / COMBO_WINDOW), 5);
  }

  // Wave, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW_W - 24, 20);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(String(world.wave), VIEW_W - 24, 46);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('MUTIARA ' + world.collected, VIEW_W - 24, 72);

  // Dash readiness, bottom-left.
  ctx.textAlign = 'left';
  const ready = world.dashCooldown <= 0;
  ctx.fillStyle = ready ? '#4dffc3' : COLORS.dim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(ready ? 'DASH SIAP — SPASI' : 'DASH...', 24, VIEW_H - 34);
  ctx.fillStyle = 'rgba(77,255,195,0.3)';
  ctx.fillRect(24, VIEW_H - 28, 90, 5);
  ctx.fillStyle = '#4dffc3';
  ctx.fillRect(24, VIEW_H - 28, 90 * (ready ? 1 : 1 - world.dashCooldown / DASH_COOLDOWN), 5);

  // Controls hint, bottom-center.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(143,184,216,0.75)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('PANAH / WASD — GERAK   •   MOUSE — ARAHKAN PARI   •   SPASI — DASH   •   R — RESTART', VIEW_W / 2, VIEW_H - 12);

  // Shield badge, bottom-right.
  if (world.shield) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4dffc3';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('★ PERISAI AKTIF', VIEW_W - 24, VIEW_H - 34);
  }

  // Wave banner, center.
  if (world.bannerTimer > 0 && world.banner) {
    const a = Math.min(1, world.bannerTimer);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.shadowColor = '#39c6ff';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText(world.banner, VIEW_W / 2, 190);
    ctx.restore();
  }
}

function drawStart(ctx, world, t) {
  ctx.fillStyle = 'rgba(3,16,31,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  const title = ctx.createLinearGradient(380, 0, 900, 0);
  title.addColorStop(0, '#2fd4ff');
  title.addColorStop(0.5, '#eaf6ff');
  title.addColorStop(1, '#ffd94d');
  ctx.fillStyle = title;
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.shadowColor = '#39c6ff';
  ctx.shadowBlur = 26;
  ctx.fillText('TIDE RUSH', VIEW_W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#9fdcff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('ARUS MUTIARA TERUMBU NEON', VIEW_W / 2, 186);

  ctx.fillStyle = COLORS.text;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Kumpulkan MUTIARA — kombo menaikkan skor  •  Hindari RANJAU, BELUT LISTRIK, UBUR-UBUR', VIEW_W / 2, 236);
  ctx.fillText('Dekati bahaya tanpa tersentuh = NEAR MISS +5  •  SPASI = DASH (kebal sesaat, tangkap 2x)', VIEW_W / 2, 264);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Setiap WAVE makin cepat dan makin padat — bertahanlah selama mungkin!', VIEW_W / 2, 292);

  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('PANAH / WASD — GERAK      MOUSE — ARAHKAN PARI      SPASI — DASH', VIEW_W / 2, 340);

  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('TEKAN SPASI ATAU KLIK UNTUK MULAI', VIEW_W / 2, 396);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.dim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Suara menyala setelah klik / tombol pertama  •  Tanpa unduhan, tanpa login', VIEW_W / 2, 432);
}

function drawGameOver(ctx, world, t) {
  ctx.fillStyle = 'rgba(10,4,12,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d6d';
  ctx.font = 'bold 76px system-ui, sans-serif';
  ctx.shadowColor = '#ff4d6d';
  ctx.shadowBlur = 24;
  ctx.fillText('GAME OVER', VIEW_W / 2, 150);
  ctx.shadowBlur = 0;

  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('SKOR AKHIR', VIEW_W / 2, 196);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText(fmt(world.score), VIEW_W / 2, 252);

  ctx.fillStyle = COLORS.text;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(
    'WAVE ' + world.wave + '   •   MUTIARA ' + world.collected +
    '   •   NEAR MISS ' + world.nearMisses + '   •   KOMBO TERBAIK x' + Math.max(1, world.bestCombo),
    VIEW_W / 2, 292,
  );
  ctx.fillStyle = '#ff9d2e';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Penyebab: ' + (world.deathCause || 'ARAM TERUMBU'), VIEW_W / 2, 326);
  if (world.best > 0) {
    ctx.fillStyle = COLORS.dim;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('SKOR TERBAIK: ' + fmt(world.best), VIEW_W / 2, 356);
  }
  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#4dffc3';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('TEKAN R ATAU KLIK UNTUK MAIN LAGI', VIEW_W / 2, 404);
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, world, t) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackground(ctx, world, t);
  drawBubbles(ctx, world);
  for (const pearl of world.pearls) drawPearl(ctx, pearl, t);
  for (const mine of world.mines) drawMine(ctx, mine, t);
  for (const eel of world.eels) drawEel(ctx, eel, t);
  for (const jelly of world.jellies) drawJelly(ctx, jelly, t);
  for (const pu of world.powerups) drawPowerup(ctx, pu, t);
  drawParticles(ctx, world);
  // Blink while invulnerable after a hit.
  const alpha = world.invuln > 0 && world.state === 'play'
    ? (Math.floor(t * 12) % 2 === 0 ? 0.35 : 0.9)
    : (world.player.dead ? 0.35 : 1);
  drawManta(ctx, world.player.x, world.player.y, world.player.angle, world.player.flap, alpha, world.shield);
  drawFloats(ctx, world);
  ctx.restore();

  if (world.state === 'play') {
    drawHUD(ctx, world);
  } else if (world.state === 'start') {
    drawStart(ctx, world, t);
  } else if (world.state === 'over') {
    drawGameOver(ctx, world, t);
  }
}
