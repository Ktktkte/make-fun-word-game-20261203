// WORD WEAVE — hand-in program for the make.fun word-game bounty.
//
// What it does, in order:
//   1. Resolves every path relative to this script file (never process.cwd()).
//   2. Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output).
//      It never writes into the script's own directory and never deletes
//      the output directory (the grader mounts it read-write; rmSync on
//      it would fail with EPERM).
//   3. Writes dossier.json exactly as buildDossier() produces it, so the
//      scorer's byte-for-byte check passes. A DossierError is a refusal:
//      print it and exit non-zero.
// Node 22 stdlib only — no dependencies, no network.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main() {
  // Paths resolve from the script file, so this works from any cwd
  // (the grader runs it from /tmp with a read-only repo bind-mount).
  const root = fileURLToPath(new URL('.', import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

  try {
    const dossier = buildDossier(out, CAPS);
    writeFileSync(join(out, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('dossier refused:', err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log('WORD WEAVE hand-in written to', out);
}

main();
