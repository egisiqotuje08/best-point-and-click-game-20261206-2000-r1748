// Handoff for "The Last Lighthouse Cat", a point-and-click adventure built for the
// make.fun best-point-and-click-game bounty (Node 22, standard library only).
//
// The playable game is the static tree in game/ next to this file: index.html plus
// plain ES modules under game/js/, a stylesheet, and nothing fetched over the
// network. This program stages that tree for the grader. It copies game/ and
// screenshots/ into the output directory (/output in the grader's container, or
// $MAKEFUN_OUTPUT_DIR when run locally) and writes dossier.json there with the
// vendored make.fun library, which is the summary the judge reads.
//
// Before copying anything it checks the entry the way the scorer will: the game
// tree must hold index.html and stay inside the gate caps, and screenshots/ must
// hold 3 or 4 real PNG/JPEG renders, each within the size cap, the first by name
// being the cover. A short inventory of what was staged is printed to stdout so a
// local run shows exactly what will be handed in. Any problem is reported on
// stderr and the process exits 1 without writing a dossier.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, readGameTree, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// Gate caps for this bounty. Only text_max_bytes shapes the dossier bytes; the
// rest make this program refuse exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const SHOT_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function startsWithMagic(bytes: Uint8Array, magic: number[]): boolean {
  return magic.every((b, i) => bytes[i] === b);
}

interface ShotInfo {
  name: string;
  bytes: number;
  kind: 'PNG' | 'JPEG';
}

/** The screenshots that will be handed in, in name order, or the problems found. */
function inspectScreenshots(): { shots: ShotInfo[]; problems: string[] } {
  const problems: string[] = [];
  const shots: ShotInfo[] = [];
  if (!existsSync(shotsDir)) {
    return { shots, problems: ['screenshots/ is missing (it must hold 3 or 4 PNG or JPEG renders)'] };
  }
  const names = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (names.length < 3 || names.length > caps.screenshots!.max) {
    problems.push(`screenshots/ holds ${names.length} image(s); the bounty wants 3 or 4`);
  }
  for (const name of names) {
    if (!SHOT_NAME.test(name)) {
      problems.push(`screenshots/${name}: name must be letters, digits and . _ -, 1 to 128 characters`);
      continue;
    }
    const bytes = readFileSync(join(shotsDir, name));
    const kind = startsWithMagic(bytes, PNG_MAGIC) ? 'PNG' : startsWithMagic(bytes, JPEG_MAGIC) ? 'JPEG' : null;
    if (kind === null) {
      problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
      continue;
    }
    if (bytes.length > caps.screenshots!.max_bytes) {
      problems.push(`screenshots/${name} is ${bytes.length} bytes (max ${caps.screenshots!.max_bytes})`);
      continue;
    }
    shots.push({ name, bytes: bytes.length, kind });
  }
  return { shots, problems };
}

/** Every JavaScript module under game/js/, with its size, in name order. */
function listGameModules(): { path: string; bytes: number }[] {
  const jsDir = join(gameDir, 'js');
  if (!existsSync(jsDir)) return [];
  return readdirSync(jsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.m?js$/i.test(e.name))
    .map((e) => ({ path: `game/js/${e.name}`, bytes: readFileSync(join(jsDir, e.name)).length }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

function fail(problems: string[]): never {
  console.error('main.ts: entry not handed in:');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

// ---- preflight: refuse early, with every problem named, before staging ----
const problems: string[] = [];
let tree;
try {
  tree = readGameTree(gameDir, caps);
} catch (err) {
  if (err instanceof DossierError) fail([err.message]);
  throw err;
}
if (!tree.files.some((f) => f.path === 'index.html')) {
  problems.push('game/index.html is missing (the page a browser opens, at the root of game/)');
}
const modules = listGameModules();
if (modules.length === 0) problems.push('game/js/ holds no JavaScript module (the game logic lives there)');
// The page must actually boot the game: its module script has to name a file
// that exists under game/js/, or the judge would open a dead page.
if (problems.length === 0) {
  const page = readFileSync(join(gameDir, 'index.html'), 'utf8');
  const boot = /<script[^>]+src="\.?\/?(js\/[^"]+\.m?js)"/i.exec(page)?.[1];
  if (boot === undefined) {
    problems.push('game/index.html loads no module script from game/js/ (the game would never start)');
  } else if (!tree.files.some((f) => f.path === boot)) {
    problems.push(`game/index.html loads ${boot}, but game/${boot} does not exist`);
  }
}
const { shots, problems: shotProblems } = inspectScreenshots();
problems.push(...shotProblems);
if (problems.length > 0) fail(problems);

// ---- stage the entry exactly as the grader expects it ----
mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, caps);
} catch (err) {
  if (err instanceof DossierError) fail([`buildDossier refuses this entry: ${err.message}`]);
  throw err;
}
writeFileSync(join(outDir, 'dossier.json'), dossier);

// ---- report what was handed in ----
const sources = tree.files.filter((f) => f.cls === 'source');
console.log('The Last Lighthouse Cat — entry staged');
console.log(`  output:      ${outDir}`);
console.log(`  game files:  ${tree.count} entries, ${tree.totalBytes} bytes (${sources.length} source files)`);
console.log('  game/js modules:');
for (const m of modules) console.log(`    ${m.path} (${m.bytes} bytes)`);
console.log(`  screenshots: ${shots.length} (cover: ${shots[0]!.name})`);
for (const s of shots) console.log(`    screenshots/${s.name} (${s.kind}, ${s.bytes} bytes)`);
console.log(`  dossier:     dossier.json (${dossier.length} bytes)`);
console.log('  validation:  index.html present, modules listed, screenshots verified, dossier built');
