// Lanternfall Reach entry program (Node 22, standard library only).
// The game itself is the static site under game/ — open game/index.html in a
// desktop browser and it plays offline with no network request: an open
// world valley you cross on foot, by horse-cart and by sailboat, following
// the golden quest route on the minimap to relight five beacons from
// Bramblewick Town to the Cape Lantern lighthouse. This program hands the
// entry in: it copies game/ and screenshots/ beside this file to /output
// (or MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored library, which must stay byte-for-byte
// the kit's copy.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('Lanternfall Reach: game/, screenshots/ and dossier.json written to', out);
