// Lullock's hand-in: copy game/ and screenshots/ beside this file to /output
// (or MAKEFUN_OUTPUT_DIR outside the grader) and write /output/dossier.json
// with the vendored make.fun dossier library. Node 22+, standard library only.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps, as the kit's scorer reads them: the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most
// 993 files and 48 MiB, every path under game/ at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Walk a directory tree and count what the hand-in holds: entries (files and
// directories together), plain files, and their bytes in all.
function countTree(dir: string): { entries: number; files: number; bytes: number } {
  let entries = 0;
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      entries++;
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) {
        files++;
        bytes += statSync(path).size;
      }
    }
  }
  return { entries, files, bytes };
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // A one-line receipt for the hand-in, and a guard that the whole output
  // still fits the platform's own cap (1,000 entries, 64 MiB) that game/,
  // screenshots/ and dossier.json share.
  const handedIn = countTree(out);
  if (handedIn.entries > 1000) {
    console.error(`main.ts: refusing hand-in: /output holds ${handedIn.entries} entries (max 1000)`);
    process.exitCode = 1;
  } else {
    console.log(
      `lullock: handed in ${handedIn.files} files (${handedIn.bytes.toLocaleString('en-US')} bytes), ` +
      `dossier ${dossier.length.toLocaleString('en-US')} bytes -> ${join(out, 'dossier.json')}`,
    );
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output, so a local run is where this is read.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
