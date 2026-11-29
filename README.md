# lullock-the-bedtime-puzzle-20261129

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Orchdhaaa/lullock-the-bedtime-puzzle-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Orchdhaaa/lullock-the-bedtime-puzzle-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle for one tired adult: a brass moon-dial turns slowly in a night garden, three stars settle one by one into a constellation, the sky dims and the lullaby quiets with every star, and the session closes on three slow breaths. No score, no timer, no fail state, no fast action. Just the dial, the darkening sky, and goodnight.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No install, no network.

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. Drag the dial, or use the left and right arrow keys. Press M to mute, R to begin again after the session ends.

## How a session goes

1. **Turn** — the moon-dial turns at a gentle pace, never fast. Drag it, or nudge it with the arrow keys.
2. **Settle** — when a star marker meets its constellation star, it locks in with a soft bell, the garden darkens a step, and the lullaby grows quieter.
3. **Breathe** — after the third star, the dial fades and the moon breathes with you: in for four seconds, out for six, three times. Then goodnight.

Everything is drawn and synthesized in code: the sky, the moon, the hills, the fireflies, and the lullaby (WebAudio oscillators, no audio files). The app is plain static files under `game/`, and `main.ts` hands it in by copying `game/` and `screenshots/` to the output and writing the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1kansq7j&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
