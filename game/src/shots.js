// Screenshot presets: ?shot=start shows the bright opening, ?shot=play the
// dimmed middle of the session, ?shot=end the breathing cue. Each one sets
// the same state a player would reach, so the pictures are honest renders
// of the app's own code.

// Apply a preset to a fresh state object. Returns true when a preset matched.
export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    state.phase = 'play';
    state.dim = 0;
    return true;
  }
  if (shot === 'play') {
    // Two stars settled, the third marker halfway to its star, scene dimmed.
    state.phase = 'play';
    state.dial.settled = [true, true, false];
    state.dial.rotation = 168;
    state.dial.lockFlash = [0, 0, 0];
    state.dim = 0.62;
    return true;
  }
  if (shot === 'end') {
    // All three settled, night fully in, mid-inhale of the second breath.
    state.phase = 'breath';
    state.dial.settled = [true, true, true];
    state.dial.rotation = 300;
    state.dial.lockFlash = [0, 0, 0];
    state.dim = 0.96;
    state.breath.started = true;
    state.breath.elapsed = 13;
    return true;
  }
  return false;
}
