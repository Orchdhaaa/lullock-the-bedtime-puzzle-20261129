// The closing breathing cue: after the third star settles, the dial fades,
// the moon grows, and a slow circle breathes with the player — in for four
// seconds, out for six — three times, then a quiet goodnight.

import { BREATH, PALETTE, VIEW } from './config.js';

export function createBreath() {
  return {
    elapsed: 0, // seconds since the cue began
    started: false,
  };
}

export function startBreath(breath) {
  breath.started = true;
  breath.elapsed = 0;
}

// Total length of the cue, in seconds.
export function breathTotal() {
  return (BREATH.inSeconds + BREATH.outSeconds) * BREATH.breaths;
}

export function breathDone(breath) {
  return breath.started && breath.elapsed >= breathTotal();
}

// 0..1 through the current breath, and whether it is an inhale or exhale.
export function breathPhase(breath) {
  const cycle = BREATH.inSeconds + BREATH.outSeconds;
  const t = breath.elapsed % cycle;
  if (t < BREATH.inSeconds) return { kind: 'in', t: t / BREATH.inSeconds };
  return { kind: 'out', t: (t - BREATH.inSeconds) / BREATH.outSeconds };
}

function easeInOut(x) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function drawBreath(ctx, breath, time) {
  const phase = breathPhase(breath);
  // The breathing circle swells as the breath comes in, settles as it leaves.
  const scale = phase.kind === 'in'
    ? 0.72 + 0.28 * easeInOut(phase.t)
    : 1 - 0.28 * easeInOut(phase.t);
  const cx = VIEW.width / 2;
  const cy = 360;
  const r = 150 * scale;

  // A halo that grows with the breath.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 2.1);
  halo.addColorStop(0, 'rgba(245, 230, 200, 0.28)');
  halo.addColorStop(1, 'rgba(245, 230, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - r * 2.2, cy - r * 2.2, r * 4.4, r * 4.4);

  // The moon itself, breathing.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#c9b48c';
  ctx.beginPath();
  ctx.arc(cx - r * 0.3, cy - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + r * 0.22, cy + r * 0.14, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // The cue words, paced to the breath.
  const breathNo = Math.min(BREATH.breaths, Math.floor(breath.elapsed / (BREATH.inSeconds + BREATH.outSeconds)) + 1);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(phase.kind === 'in' ? 'breathe in…' : 'breathe out…', cx, cy + r + 78);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText(`breath ${breathNo} of ${BREATH.breaths}`, cx, cy + r + 108);
}
