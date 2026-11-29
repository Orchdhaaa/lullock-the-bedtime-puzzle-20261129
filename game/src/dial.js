// The moon-dial: a brass ring the player turns slowly to settle three stars
// into the constellation. Markers that lock drift off the dial and stay lit
// in the sky; the dial keeps the ones still waiting.

import { DIAL, PALETTE } from './config.js';

const TAU = Math.PI * 2;
const toRad = (deg) => (deg * Math.PI) / 180;

// Shortest signed difference between two angles, in degrees (-180, 180].
export function angleDiff(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

export function createDial() {
  return {
    rotation: 0, // degrees, where the dial currently points
    velocity: 0, // deg/s, eased toward the player's drag or keys
    targetVelocity: 0,
    settled: [false, false, false], // one flag per marker
    lockFlash: [0, 0, 0], // glow that fades after a lock (0..1)
    nearest: -1, // marker currently near its star, for the hint glimmer
  };
}

// Absolute angle of a marker on the dial, in degrees.
export function markerAngle(dial, i) {
  return (DIAL.markers[i] + dial.rotation + 360) % 360;
}

// A marker's target star position on the constellation ring.
export function targetPos(i) {
  const a = toRad(DIAL.targets[i]);
  return {
    x: DIAL.x + Math.cos(a) * DIAL.ringRadius,
    y: DIAL.y + Math.sin(a) * DIAL.ringRadius,
  };
}

// A marker's current position on the dial face.
export function markerPos(dial, i) {
  const a = toRad(markerAngle(dial, i));
  return {
    x: DIAL.x + Math.cos(a) * (DIAL.outerRadius - 26),
    y: DIAL.y + Math.sin(a) * (DIAL.outerRadius - 26),
  };
}

// Step the dial one frame: ease velocity toward the target, cap the speed so
// it can never spin fast, then check every waiting marker for a lock.
export function stepDial(dial, dt, onLock) {
  dial.velocity += (dial.targetVelocity - dial.velocity) * Math.min(1, dt * 5);
  if (dial.velocity > DIAL.maxSpeed) dial.velocity = DIAL.maxSpeed;
  if (dial.velocity < -DIAL.maxSpeed) dial.velocity = -DIAL.maxSpeed;
  dial.rotation = (dial.rotation + dial.velocity * dt + 360) % 360;

  dial.nearest = -1;
  let best = DIAL.hintWindow;
  for (let i = 0; i < 3; i++) {
    if (dial.settled[i]) continue;
    const d = Math.abs(angleDiff(markerAngle(dial, i), DIAL.targets[i]));
    if (d < best) {
      best = d;
      dial.nearest = i;
    }
    if (d <= DIAL.lockWindow) {
      dial.settled[i] = true;
      dial.lockFlash[i] = 1;
      onLock(i);
    }
  }
  for (let i = 0; i < 3; i++) {
    dial.lockFlash[i] = Math.max(0, dial.lockFlash[i] - dt * 0.5);
  }
}

function drawStar(ctx, x, y, r, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.38;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawRing(ctx) {
  const brass = ctx.createLinearGradient(DIAL.x - DIAL.outerRadius, DIAL.y - DIAL.outerRadius, DIAL.x + DIAL.outerRadius, DIAL.y + DIAL.outerRadius);
  brass.addColorStop(0, PALETTE.brassLight);
  brass.addColorStop(0.5, PALETTE.brassDark);
  brass.addColorStop(1, PALETTE.brassLight);
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(DIAL.x, DIAL.y, DIAL.outerRadius, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(DIAL.x, DIAL.y, DIAL.innerRadius, 0, TAU);
  ctx.fill();
  // Engraved ticks around the rim.
  ctx.strokeStyle = 'rgba(232, 224, 208, 0.5)';
  ctx.lineWidth = 1;
  for (let deg = 0; deg < 360; deg += 6) {
    const a = toRad(deg);
    const long = deg % 30 === 0;
    const r1 = DIAL.outerRadius - (long ? 18 : 10);
    ctx.beginPath();
    ctx.moveTo(DIAL.x + Math.cos(a) * r1, DIAL.y + Math.sin(a) * r1);
    ctx.lineTo(DIAL.x + Math.cos(a) * (DIAL.outerRadius - 4), DIAL.y + Math.sin(a) * (DIAL.outerRadius - 4));
    ctx.stroke();
  }
  // A crescent pointer at the top of the dial face.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(DIAL.x, DIAL.y, 52, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(DIAL.x + 16, DIAL.y - 8, 46, 0, TAU);
  ctx.fill();
}

export function drawDial(ctx, dial, time) {
  // The constellation ring: a faint dotted circle with the three waiting stars.
  ctx.save();
  ctx.translate(DIAL.x, DIAL.y);
  ctx.rotate(toRad(dial.rotation));
  ctx.setLineDash([2, 9]);
  ctx.strokeStyle = 'rgba(205, 215, 255, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, DIAL.outerRadius - 26, 0, TAU);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  // Target stars on the outer ring, with a glimmer when a marker is near.
  for (let i = 0; i < 3; i++) {
    const p = targetPos(i);
    const near = dial.nearest === i && !dial.settled[i];
    const lit = dial.settled[i];
    const pulse = near ? 0.6 + 0.4 * Math.sin(time * 3) : 0;
    const r = lit ? 13 : near ? 11 + pulse * 2 : 9;
    if (lit || near) {
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 3);
      glow.addColorStop(0, 'rgba(255, 233, 184, 0.55)');
      glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - r * 3, p.y - r * 3, r * 6, r * 6);
    }
    drawStar(ctx, p.x, p.y, r, lit ? PALETTE.starWarm : PALETTE.star, lit ? 1 : near ? 0.95 : 0.55);
  }

  drawRing(ctx);

  // Markers still riding the dial.
  for (let i = 0; i < 3; i++) {
    if (dial.settled[i]) continue;
    const p = markerPos(dial, i);
    const near = dial.nearest === i;
    if (near) {
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
      glow.addColorStop(0, 'rgba(255, 233, 184, 0.5)');
      glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - 34, p.y - 34, 68, 68);
    }
    drawStar(ctx, p.x, p.y, near ? 13 : 11, PALETTE.starWarm, 1);
  }

  // Settled stars shine in the sky where they locked, with a fading flash.
  for (let i = 0; i < 3; i++) {
    if (!dial.settled[i]) continue;
    const p = targetPos(i);
    const flash = dial.lockFlash[i];
    if (flash > 0) {
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 40 + flash * 40);
      glow.addColorStop(0, `rgba(255, 233, 184, ${0.6 * flash})`);
      glow.addColorStop(1, 'rgba(255, 233, 184, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - 90, p.y - 90, 180, 180);
    }
  }

  // A thin thread joins the settled stars, so the constellation grows.
  const settled = [0, 1, 2].filter((i) => dial.settled[i]);
  if (settled.length >= 2) {
    ctx.strokeStyle = 'rgba(255, 233, 184, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    settled.forEach((i, k) => {
      const p = targetPos(i);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }
}
