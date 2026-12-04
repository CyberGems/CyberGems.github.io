/**
 * Generate public/suite.json from src/data/apps/*.json.
 *
 * This is the canonical source for the suite: every app bundles a copy and reads
 * it without network access (the tray uses it for its "More from CyberGems"
 * submenu). Because the apps render six languages, a tagline that reaches a
 * generated manifest must carry all six, and a missing one fails the build here
 * rather than rendering the app name in four languages.
 *
 * Usage: node scripts/build-suite-json.mjs
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Languages every generated tagline must carry, in the suite order. */
const TAGLINE_LANGUAGES = ['en', 'es', 'de', 'fr', 'it', 'pt'];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'data', 'apps');
const apps = [];
const incomplete = [];

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  if (data.published !== true) continue;
  if (!data || typeof data.slug !== 'string' || typeof data.name !== 'string') continue;
  const tagline = data.tagline && typeof data.tagline === 'object' ? data.tagline : undefined;
  const missing = tagline
    ? TAGLINE_LANGUAGES.filter(
        (code) => typeof tagline[code] !== 'string' || tagline[code].trim() === '',
      )
    : TAGLINE_LANGUAGES;
  if (missing.length > 0) incomplete.push({ slug: data.slug, missing });
  apps.push({
    slug: data.slug,
    name: data.name,
    tagline,
    site: `https://cybergems.org/apps/${data.slug}/`,
    repo: typeof data.repo === 'string' ? data.repo : null,
    wiki: typeof data.wiki === 'string' ? data.wiki : null,
  });
}

if (incomplete.length > 0) {
  console.error('suite.json: a published tagline must carry every language the apps render:');
  for (const { slug, missing } of incomplete) {
    console.error(`  - ${slug}: missing ${missing.join(', ')}`);
  }
  process.exit(1);
}

apps.sort((a, b) => a.slug.localeCompare(b.slug));

const target = join(root, 'public', 'suite.json');
let updated = new Date().toISOString().slice(0, 10);

// Keep the stamp tied to the data, not to the last build: rebuilding with
// unchanged app metadata must not dirty the tracked manifest.
if (existsSync(target)) {
  try {
    const current = JSON.parse(readFileSync(target, 'utf8'));
    const sameApps = JSON.stringify(current.apps) === JSON.stringify(apps);
    if (sameApps && current.count === apps.length && typeof current.updated === 'string') {
      updated = current.updated;
    }
  } catch {
    // An unreadable or incomplete manifest is regenerated from scratch.
  }
}

const out = {
  updated,
  count: apps.length,
  apps,
};

const next = JSON.stringify(out, null, 2) + '\n';
const previous = existsSync(target) ? readFileSync(target, 'utf8') : null;
if (previous !== next) writeFileSync(target, next);
console.log(`suite.json: ${apps.length} apps -> public/suite.json`);
