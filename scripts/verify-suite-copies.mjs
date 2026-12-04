/**
 * Fail when an app's bundled suite manifest has drifted from the canonical one.
 *
 * `public/suite.json` is generated here from `src/data/apps/*.json`, and every
 * app ships a copy so its tray can list the suite without network access. A
 * copy that is stale shows the wrong tagline, and until now nothing noticed: the
 * copies were months behind and still carried the older two-language text.
 *
 * This compares the data every copy must share and ignores `updated`, because
 * each app keeps its own stamp. It is a report, not a repair: run
 * `node scripts/sync-suite-copies.mjs` to write the copies from the canonical
 * manifest.
 *
 * Usage: node scripts/verify-suite-copies.mjs
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

/** Every place an app bundles the manifest, relative to the suite root. */
const COPIES = [
  ['CyberClock', 'src/assets/suite/suite.json'],
  ['CyberGo', 'public/suite/suite.json'],
  ['CyberLauncher', 'public/assets/suite/suite.json'],
  ['CyberLauncher', 'public/suite/suite.json'],
  ['CyberNotes', 'public/suite/suite.json'],
  ['CyberViewer', 'assets/suite/suite.json'],
];

const canonicalPath = join(root, 'public', 'suite.json');
const canonical = JSON.parse(readFileSync(canonicalPath, 'utf8'));

/** The part of the manifest every copy must match. `updated` is per app. */
const payload = (manifest) => ({ count: manifest.count, apps: manifest.apps });

const expected = JSON.stringify(payload(canonical));
const problems = [];

for (const [app, path] of COPIES) {
  const target = resolve(root, '..', app, path);
  const label = relative(resolve(root, '..'), target).split('\\').join('/');
  if (!existsSync(target)) {
    problems.push(`${label}: missing`);
    continue;
  }
  let copy;
  try {
    copy = JSON.parse(readFileSync(target, 'utf8'));
  } catch (error) {
    problems.push(`${label}: unreadable (${error.message})`);
    continue;
  }
  if (JSON.stringify(payload(copy)) === expected) continue;

  const byCopy = new Map((copy.apps ?? []).map((entry) => [entry.slug, entry]));
  const byCanonical = new Map(canonical.apps.map((entry) => [entry.slug, entry]));
  const details = [];
  for (const slug of byCanonical.keys()) {
    if (!byCopy.has(slug)) details.push(`${slug}: missing`);
  }
  for (const slug of byCopy.keys()) {
    if (!byCanonical.has(slug)) details.push(`${slug}: not published`);
  }
  for (const [slug, entry] of byCanonical) {
    const other = byCopy.get(slug);
    if (!other) continue;
    if (JSON.stringify(other.tagline) !== JSON.stringify(entry.tagline)) {
      details.push(`${slug}.tagline`);
    }
    for (const field of ['name', 'site', 'repo', 'wiki']) {
      if (other[field] !== entry[field]) details.push(`${slug}.${field}`);
    }
  }
  problems.push(`${label}: differs in ${details.length ? details.join(', ') : 'count'}`);
}

if (problems.length === 0) {
  console.log(`Suite copies verified: ${COPIES.length} copies match public/suite.json.`);
  process.exit(0);
}

console.error(`suite:check: ${problems.length} bundled manifest(s) drifted from public/suite.json:`);
for (const problem of problems) console.error(`  - ${problem}`);
console.error('  Run node scripts/sync-suite-copies.mjs in _Website, then commit each app.');
process.exit(1);
