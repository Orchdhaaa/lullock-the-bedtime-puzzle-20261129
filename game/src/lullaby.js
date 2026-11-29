// The lullaby: a soft synthesized pad and a bell for each settled star.
// No audio files, no network: every sound is an oscillator, made on the spot.

export function createLullaby() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    started: false,
    muted: false,
  };
}

// Start the pad on the player's first gesture (browsers require one).
export function startLullaby(song) {
  if (song.started) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    song.ctx = ctx;
    song.master = ctx.createGain();
    song.master.gain.value = 0;
    song.master.connect(ctx.destination);
    // Two detuned triangle voices a fifth apart, through a low, warm filter.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.connect(song.master);
    song.padGain = ctx.createGain();
    song.padGain.gain.value = 0.5;
    song.padGain.connect(filter);
    for (const [freq, detune] of [[110, -4], [164.81, 3], [220, 0]]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const voice = ctx.createGain();
      voice.gain.value = freq === 220 ? 0.12 : 0.3;
      osc.connect(voice);
      voice.connect(song.padGain);
      osc.start();
    }
    // A slow swell on the filter, so the pad breathes on its own.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    song.started = true;
  } catch (e) {
    song.started = false;
  }
}

// Ease the master volume toward its target; called every frame.
export function setLullabyVolume(song, target) {
  if (!song.started || !song.master || !song.ctx) return;
  const now = song.ctx.currentTime;
  const value = song.muted ? 0 : target;
  song.master.gain.setTargetAtTime(value, now, 0.8);
}

// One soft bell when a star settles: a sine that fades like a struck bowl.
export function playBell(song, step) {
  if (!song.started || !song.ctx || !song.master) return;
  const ctx = song.ctx;
  const base = [523.25, 587.33, 659.25][step] || 523.25;
  for (const [freq, gain] of [[base, 0.5], [base * 2, 0.14]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.2);
    osc.connect(g);
    g.connect(song.master);
    osc.start();
    osc.stop(ctx.currentTime + 3.4);
  }
}

export function toggleMute(song) {
  song.muted = !song.muted;
  return song.muted;
}
