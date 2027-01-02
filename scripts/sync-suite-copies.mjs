/**
 * Write every app's bundled suite manifest from the canonical one.
 *
 * `public/suite.json` is generated from `src/data/apps/*.json` and each app
 * bundles a copy for its offline tray. This rewrites those copies, keeping each
 * app's own `updated` stamp so the data moves and the app's date does not.
 *
 * Usage: node scripts/sync-suite-copies.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const suiteRoot = resolve(root, '..');

/** Every place an app bundles the manifest, relative to the suite root. */
const COPIES = [
  ['CyberClock', 'src/assets/suite/suite.json'],
  ['CyberFeeds', 'resources/suite/suite.json'],
  ['CyberFiles', 'public/suite/suite.json'],
  ['CyberGo', 'public/suite/suite.json'],
  ['CyberLauncher', 'public/assets/suite/suite.json'],
  ['CyberLauncher', 'public/suite/suite.json'],
  ['CyberManager', 'src/CyberManager.UI/Assets/Suite/suite.json'],
  ['CyberNotes', 'public/suite/suite.json'],
  ['CyberPaste', 'frontend/src/data/suite.json'],
  ['CyberPDF', 'src/CyberPDF.UI/Assets/Suite/suite.json'],
  ['CyberTray', 'public/suite/suite.json'],
  ['CyberViewer', 'assets/suite/suite.json'],
  ['CyberWall', 'src/CyberWall.UI/Assets/Suite/suite.json'],
  ['CyberWords', 'frontend/src/data/suite.json'],
];

const canonicalSource = join(root, 'public', 'suite.json');
const canonical = JSON.parse(readFileSync(canonicalSource, 'utf8'));

let written = 0;
for (const [app, path] of COPIES) {
  const target = join(suiteRoot, app, path);
  const label = relative(suiteRoot, target).split('\\').join('/');
  if (!existsSync(target)) {
    console.error(`  - ${label}: missing, nothing to sync`);
    continue;
  }
  const current = readFileSync(target, 'utf8');
  const stamp = JSON.parse(current).updated ?? canonical.updated;
  const next = { ...canonical, updated: stamp };
  const newline = current.includes('\r\n') ? '\r\n' : '\n';
  const rendered = (JSON.stringify(next, null, 2) + '\n').replace(/\n/g, newline);
  if (rendered === current) continue;
  writeFileSync(target, rendered);
  written += 1;
  console.log(`  updated ${label}`);
}

console.log(
  written === 0
    ? `suite:sync: ${COPIES.length} copies already match public/suite.json.`
    : `suite:sync: ${written} of ${COPIES.length} copies rewritten.`,
);
