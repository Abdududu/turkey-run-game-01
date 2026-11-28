// Pardon or Perish — Tom's Great Escape, the entry program for turkey-run-game-01.
// Node 22, standard library only. It assembles the entry the grader runs: copy this
// directory's game/ and screenshots/ into the output directory and write the dossier
// (makefun/dossier/v1) that summarises the game for the judge, using the vendored
// make.fun library. The game itself is plain static files — game/index.html plus its
// ES modules, no library and no network — so a desktop browser plays it offline.
// Deterministic: the same input files always produce the same output bytes.
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Build the entry output with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

console.log(`entry written to ${outputDir}`);
