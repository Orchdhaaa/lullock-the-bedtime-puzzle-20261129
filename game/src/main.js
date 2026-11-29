// Lullock: one slow rotating puzzle that dims and quiets, then breathes.
// Boot, game loop, input (drag the dial, or arrow keys), and the phases:
// play -> breath -> done. No score, no timer, no fail state.

import { VIEW, DIAL } from './config.js';
import { drawScene } from './scene.js';
import { createDial, stepDial, drawDial, angleDiff } from './dial.js';
import { dimTarget, volumeForDim, settledCount } from './dim.js';
import { createLullaby, startLullaby, setLullabyVolume, playBell, toggleMute } from './lullaby.js';
import { createBreath, startBreath, breathDone, drawBreath } from './breath.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Collect page errors where the screenshot driver can read them.
window.__pageErrors = [];
window.addEventListener('error', (e) => {
  window.__pageErrors.push(String(e.message || e.error || 'error'));
});
const statusEl = document.getElementById('status');
const hintEl = document.getElementById('hint');
const countEl = document.getElementById('count');

function fitCanvas() {
  // Fit the canvas into the space left by the title and the footer bar.
  const header = document.querySelector('.title').offsetHeight;
  const footer = document.querySelector('.bar').offsetHeight;
  const availH = Math.max(200, window.innerHeight - header - footer - 8);
  const scale = Math.min(window.innerWidth / VIEW.width, availH / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

const state = {
  phase: 'play', // play | breath | done
  dial: createDial(),
  breath: createBreath(),
  song: createLullaby(),
  dim: 0,
  elapsed: 0,
  time: 0,
  dragging: false,
  lastPointerAngle: 0,
  keys: new Set(),
  announced: '',
};

const params = new URLSearchParams(window.location.search);
const isShot = applyShot(state, params);
if (isShot) {
  // A preset puts the puzzle mid-session: the footer must say so too.
  const n = settledCount(state.dial);
  countEl.textContent = n === 3
    ? 'all three stars are home — rest now'
    : `${n} of 3 stars settled — the night deepens`;
  // And the play hint is already gone in a late-session picture, not fading.
  if (state.phase !== 'play') {
    hintEl.style.transition = 'none';
    hintEl.style.opacity = '0';
  }
}

// A handle for playtests and screenshots to read the session state.
window.__lullock = state;

function announce(text) {
  if (text === state.announced) return;
  state.announced = text;
  statusEl.textContent = text;
}

function onLock(i) {
  playBell(state.song, settledCount(state.dial) - 1);
  const n = settledCount(state.dial);
  countEl.textContent = n === 3
    ? 'all three stars are home — rest now'
    : `${n} of 3 stars settled — the night deepens`;
  announce(`Star ${n} of 3 settled. The garden grows darker and quieter.`);
  if (n === 3) {
    setTimeout(() => {
      if (state.phase === 'play') {
        state.phase = 'breath';
        startBreath(state.breath);
        announce('The puzzle is done. Breathe in… breathe out…');
      }
    }, 1400);
  }
}

// --- input: drag the dial slowly, or nudge it with the arrow keys ---

function pointerAngle(e) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((e.clientY - rect.top) / rect.height) * VIEW.height;
  return (Math.atan2(y - DIAL.y, x - DIAL.x) * 180) / Math.PI;
}

canvas.addEventListener('pointerdown', (e) => {
  startLullaby(state.song);
  state.dragging = true;
  state.lastPointerAngle = pointerAngle(e);
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.dragging || state.phase !== 'play') return;
  const a = pointerAngle(e);
  const d = angleDiff(a, state.lastPointerAngle);
  state.lastPointerAngle = a;
  // The dial follows the hand, but never faster than its gentle cap.
  state.dial.targetVelocity = Math.max(-DIAL.maxSpeed, Math.min(DIAL.maxSpeed, d * 8));
});

function endDrag() {
  state.dragging = false;
  state.dial.targetVelocity = 0;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    startLullaby(state.song);
    state.keys.add(e.key);
  }
  if (e.key === 'm' || e.key === 'M') {
    const muted = toggleMute(state.song);
    document.getElementById('sound').textContent = muted ? 'sound: off' : 'sound: on';
  }
  if ((e.key === 'r' || e.key === 'R') && state.phase === 'done') restart();
  if (e.key === 'Enter' && state.phase === 'done') restart();
});

window.addEventListener('keyup', (e) => {
  state.keys.delete(e.key);
});

document.getElementById('sound').addEventListener('click', () => {
  startLullaby(state.song);
  const muted = toggleMute(state.song);
  document.getElementById('sound').textContent = muted ? 'sound: off' : 'sound: on';
});

document.getElementById('again').addEventListener('click', () => {
  if (state.phase === 'done') restart();
});

function restart() {
  state.phase = 'play';
  state.dial = createDial();
  state.breath = createBreath();
  state.dim = 0;
  state.elapsed = 0;
  countEl.textContent = '0 of 3 stars settled — turn the dial, slowly';
  announce('A new quiet session. Turn the dial slowly.');
}

// --- frame ---

let last = performance.now();
let shotReadySent = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Arrow keys steer the dial at its slow pace.
  if (state.phase === 'play' && !state.dragging) {
    let v = 0;
    if (state.keys.has('ArrowLeft')) v -= DIAL.keySpeed;
    if (state.keys.has('ArrowRight')) v += DIAL.keySpeed;
    state.dial.targetVelocity = v;
  }

  if (state.phase === 'play') {
    stepDial(state.dial, dt, onLock);
    state.elapsed += dt;
  } else if (state.phase === 'breath') {
    state.breath.elapsed += dt;
    if (breathDone(state.breath)) {
      state.phase = 'done';
      announce('Goodnight. The session is over.');
    }
  }

  // The scene sinks toward its target dim, never in a jump.
  const target = state.phase === 'done' ? 1 : dimTarget(settledCount(state.dial), state.elapsed);
  state.dim += (target - state.dim) * Math.min(1, dt * 0.7);
  setLullabyVolume(state.song, volumeForDim(state.dim));

  drawScene(ctx, state.dim, state.time, state.phase === 'breath' ? 0 : 1);
  if (state.phase === 'play' || state.phase === 'done') {
    ctx.globalAlpha = state.phase === 'done' ? 0.25 : 1;
    drawDial(ctx, state.dial, state.time);
    ctx.globalAlpha = 1;
  }
  if (state.phase === 'breath') drawBreath(ctx, state.breath, state.time);
  if (state.phase === 'done') drawGoodnight(ctx);

  hintEl.style.opacity = state.phase === 'play' ? '1' : '0';
  document.getElementById('again').style.display = state.phase === 'done' ? 'inline-block' : 'none';

  // Screenshots wait for this flag before they capture.
  if (isShot && !shotReadySent) {
    shotReadySent = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

function drawGoodnight(ctx2) {
  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#e8e0d0';
  ctx2.font = 'italic 44px Georgia, serif';
  ctx2.fillText('goodnight.', VIEW.width / 2, 150);
  ctx2.font = '17px Georgia, serif';
  ctx2.fillStyle = '#b9b0a0';
  ctx2.fillText('the stars are home, and so are you', VIEW.width / 2, 190);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
requestAnimationFrame(frame);
