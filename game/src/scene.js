// The night garden: a sinking indigo sky, a warm moon, drifting fireflies and
// two quiet hills. Everything here is drawn, nothing is an image file.

import { PALETTE, VIEW } from './config.js';
import { mulberry32, range } from './random.js';

// A star field that never changes between opens: same seed, same sky.
function buildStars() {
  const random = mulberry32(20261129);
  const stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: range(random, 20, VIEW.width - 20),
      y: range(random, 16, 560),
      r: range(random, 0.6, 1.9),
      warm: random() < 0.22,
      twinkle: range(random, 0.4, 1.4),
      phase: range(random, 0, Math.PI * 2),
    });
  }
  return stars;
}

// Fireflies wander the lower garden on slow sine paths.
function buildFireflies() {
  const random = mulberry32(77);
  const flies = [];
  for (let i = 0; i < 22; i++) {
    flies.push({
      x: range(random, 60, VIEW.width - 60),
      y: range(random, 560, 740),
      amp: range(random, 8, 26),
      speed: range(random, 0.12, 0.3),
      phase: range(random, 0, Math.PI * 2),
      size: range(random, 1.2, 2.4),
    });
  }
  return flies;
}

const STARS = buildStars();
const FIREFLIES = buildFireflies();

// The moon hangs top-right, low and warm, and never moves.
const MOON = { x: 1010, y: 150, r: 62 };

function lerpColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t);
  const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t);
  const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

function drawSky(ctx, dim) {
  const top = lerpColor(PALETTE.skyTopStart, PALETTE.skyTopEnd, dim);
  const bottom = lerpColor(PALETTE.skyBottomStart, PALETTE.skyBottomEnd, dim);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, top);
  grad.addColorStop(0.62, bottom);
  grad.addColorStop(1, PALETTE.hillNear);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A warm band on the horizon while the evening is still young.
  if (dim < 0.85) {
    const glow = ctx.createRadialGradient(640, 640, 40, 640, 640, 560);
    glow.addColorStop(0, PALETTE.horizonGlow);
    glow.addColorStop(1, 'rgba(201, 138, 90, 0)');
    ctx.globalAlpha = (1 - dim) * 0.22;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }
}

function drawStars(ctx, dim, time) {
  for (const s of STARS) {
    const tw = 0.65 + 0.35 * Math.sin(time * s.twinkle + s.phase);
    ctx.globalAlpha = (1 - dim * 0.55) * tw;
    ctx.fillStyle = s.warm ? PALETTE.starWarm : PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, dim, breathScale) {
  // breathScale 0 hides the sky moon: the breathing moon takes its place.
  if (breathScale === 0) return;
  const r = MOON.r * breathScale;
  const halo = ctx.createRadialGradient(MOON.x, MOON.y, r * 0.4, MOON.x, MOON.y, r * 3.2);
  halo.addColorStop(0, PALETTE.moonHalo);
  halo.addColorStop(1, 'rgba(245, 230, 200, 0)');
  ctx.globalAlpha = 1 - dim * 0.5;
  ctx.fillStyle = halo;
  ctx.fillRect(MOON.x - r * 3.4, MOON.y - r * 3.4, r * 6.8, r * 6.8);
  ctx.globalAlpha = 1 - dim * 0.25;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, r, 0, Math.PI * 2);
  ctx.fill();
  // Soft craters, barely there.
  ctx.globalAlpha = (1 - dim * 0.3) * 0.14;
  ctx.fillStyle = '#c9b48c';
  for (const [dx, dy, cr] of [[-18, -12, 11], [14, 8, 8], [-6, 22, 6], [22, -18, 5]]) {
    ctx.beginPath();
    ctx.arc(MOON.x + dx * (r / 62), MOON.y + dy * (r / 62), cr * (r / 62), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Two layered hills and a few sleepy pines along the bottom.
function drawHills(ctx) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.bezierCurveTo(220, 590, 420, 660, 640, 622);
  ctx.bezierCurveTo(860, 586, 1060, 656, 1280, 618);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 700);
  ctx.bezierCurveTo(260, 660, 520, 716, 780, 682);
  ctx.bezierCurveTo(980, 660, 1140, 706, 1280, 688);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // Pines: small dark triangles, three clusters.
  ctx.fillStyle = '#100b20';
  for (const [x, y, s] of [[120, 690, 26], [150, 696, 20], [1090, 684, 24], [1120, 690, 18], [1152, 686, 21], [880, 694, 19]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 2);
    ctx.lineTo(x - s * 0.62, y);
    ctx.lineTo(x + s * 0.62, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFireflies(ctx, dim, time) {
  if (dim > 0.9) return;
  for (const f of FIREFLIES) {
    const x = f.x + Math.sin(time * f.speed + f.phase) * f.amp;
    const y = f.y + Math.cos(time * f.speed * 0.8 + f.phase) * f.amp * 0.5;
    const glow = 0.35 + 0.3 * Math.sin(time * 1.7 + f.phase * 3);
    ctx.globalAlpha = Math.max(0, glow) * (1 - dim * 0.7);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, f.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A vignette that deepens as the session dims, so the edges sink first.
function drawVignette(ctx, dim) {
  const v = ctx.createRadialGradient(640, 400, 260, 640, 400, 760);
  v.addColorStop(0, 'rgba(6, 4, 14, 0)');
  v.addColorStop(1, `rgba(6, 4, 14, ${0.25 + dim * 0.5})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawScene(ctx, dim, time, breathScale) {
  drawSky(ctx, dim);
  drawStars(ctx, dim, time);
  drawMoon(ctx, dim, breathScale);
  drawHills(ctx);
  drawFireflies(ctx, dim, time);
  drawVignette(ctx, dim);
}
