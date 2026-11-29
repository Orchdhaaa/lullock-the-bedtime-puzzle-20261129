// The slow sinking: how dark the garden gets, and how quiet the lullaby
// becomes, as the stars settle and the minutes pass.

import { DIM, SOUND } from './config.js';

// Dim runs 0 (evening) to 1 (night). Each settled star adds a step; a slow
// ambient drift adds the rest over a long, unhurried session.
export function dimTarget(settledCount, elapsedSeconds) {
  const steps = settledCount * DIM.step;
  const drift = Math.min(DIM.ambient, (elapsedSeconds / DIM.ambientSeconds) * DIM.ambient);
  return Math.min(1, steps + drift);
}

// The lullaby's volume follows the light: full at dusk, a whisper at night.
export function volumeForDim(dim) {
  return SOUND.startVolume + (SOUND.endVolume - SOUND.startVolume) * dim;
}

// How many stars are settled, from the dial's flags.
export function settledCount(dial) {
  return dial.settled.filter(Boolean).length;
}
