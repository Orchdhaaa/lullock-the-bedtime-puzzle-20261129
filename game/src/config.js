// Lullock tuning: one slow rotating puzzle that dims and quiets, then breathes.
// Every number here is a calm number: nothing moves fast, nothing flashes.

export const VIEW = { width: 1280, height: 800 };

// The moon-dial. Three star markers ride on it; three constellation stars wait
// on the outer ring. Markers settle one by one as the dial turns.
export const DIAL = {
  x: 640,
  y: 430,
  outerRadius: 215,
  innerRadius: 168,
  ringRadius: 300,
  // Dial-relative angles of the three star markers (degrees).
  markers: [15, 135, 255],
  // Absolute angles of the constellation stars they must meet (degrees).
  targets: [75, 315, 195],
  // How close (degrees) a marker must be to lock onto its star.
  lockWindow: 4,
  // How close before the target star starts to glimmer as a hint.
  hintWindow: 16,
  // The dial never spins fast: this is the cap on its angular speed (deg/s).
  maxSpeed: 42,
  // Arrow keys nudge it even slower.
  keySpeed: 26,
};

// Dimming: the sky darkens in three steps, one per settled star, plus a slow
// ambient drift so the scene keeps sinking even while the player rests.
export const DIM = {
  step: 0.3, // dim added per settled star (0.9 at three stars)
  ambient: 0.1, // slow drift over a long session
  ambientSeconds: 120,
};

// The lullaby quiets as the scene dims: full at the start, a whisper at the end.
export const SOUND = {
  startVolume: 0.5,
  endVolume: 0.08,
};

// The closing breathing cue: three slow breaths, in for 4 s, out for 6 s.
export const BREATH = {
  inSeconds: 4,
  outSeconds: 6,
  breaths: 3,
};

// Palette: dusk indigo sinking into night, a warm moon, dusty lavender stars.
export const PALETTE = {
  skyTopStart: '#2e2758',
  skyTopEnd: '#0a0718',
  skyBottomStart: '#4a3560',
  skyBottomEnd: '#141024',
  horizonGlow: '#c98a5a',
  moon: '#f5e6c8',
  moonHalo: 'rgba(245, 230, 200, 0.35)',
  star: '#cdd7ff',
  starWarm: '#ffe9b8',
  brassLight: '#a8895c',
  brassDark: '#5d4a33',
  brassEdge: '#3a2e1e',
  ink: '#e8e0d0',
  inkDim: '#b9b0a0',
  hillFar: '#241c3d',
  hillNear: '#171029',
};
