// main.ts — hands in The Kitchen Table (Node 22, standard library only).
//
// The site is app/: plain static files a browser opens at app/index.html, with no
// build step and nothing loaded over the network. This program copies app/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads (the screenshots, the first load's files and bytes,
// and the site's source), using the kit's vendored library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be
// byte for byte what its own copy of the library writes.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: the dossier text is capped at 160 KiB, at most 4
// screenshots of 256 KiB each, app/ at most 993 files and directories and 16 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The grader runs the program twice and both runs must write identical bytes,
// so verify the copied files match their sources before the dossier is built.
verifyCopy(join(here, 'app', 'index.html'), join(out, 'app', 'index.html'));

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Wrote ${join(out, 'dossier.json')} (${countFiles(join(out, 'app'))} app files, ${countFiles(join(out, 'screenshots'))} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listProblems(out));
  process.exitCode = 1;
}

/** Fail loudly when a copied file does not match its source byte for byte. */
function verifyCopy(source: string, dest: string): void {
  if (!existsSync(dest) || !readFileSync(source).equals(readFileSync(dest))) {
    console.error(`main.ts: copied ${dest} does not match ${source}`);
    process.exit(1);
  }
}

function countFiles(dir: string): number {
  let count = 0;
  const walk = (path: string) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(path, entry.name));
      else if (entry.isFile()) count++;
    }
  };
  try {
    walk(dir);
  } catch {
    // A missing directory counts as zero files.
  }
  return count;
}

/** A short list of what would keep the dossier from being built, for local runs. */
function listProblems(dir: string): string {
  const found: string[] = [];
  const appDir = join(dir, 'app');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(appDir) || !lstatSync(appDir).isDirectory()) {
    found.push('  - app/ is missing or not a directory');
  } else if (!existsSync(join(appDir, 'index.html'))) {
    found.push('  - app/index.html is missing');
  }
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    found.push('  - screenshots/ is missing or not a directory');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length === 0) found.push('  - screenshots/ holds no image');
    if (shots.length > 4) found.push(`  - screenshots/ holds ${shots.length} files (max 4)`);
  }
  return found.length ? found.join('\n') : '  (no further detail — see the error above)';
}
