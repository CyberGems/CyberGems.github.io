/**
 * Edge-case tests for check-app-entries.mjs.
 *
 * The checker has two result paths that a green run never exercises: a missing
 * sibling checkout is a skip locally but a failure under --require-all, and an
 * entry that disappears while its probes still reference it must fail instead
 * of silently verifying nothing. The absence rule from the CyberPaste fix is
 * covered here too, so a future refactor cannot drop it.
 *
 * Every case runs the real checker against the real sibling checkouts, with a
 * temporary copy of `src/data/apps` or a temporary apps root. Wiks are not
 * copied: a temporary working directory has no `wikis/`, which is exactly the
 * "not fetched" state the --require-all case needs.
 *
 * Run with: node --test scripts/check-app-entries.checks.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(scriptsDir, '..');
const checker = path.join(scriptsDir, 'check-app-entries.mjs');
// The sibling app repositories sit beside the site checkout, the same layout
// `--apps-root` accepts in CI. CI exports APP_ROOT after cloning into .apps.
const appRoot = process.env.APP_ROOT
  ? path.resolve(siteRoot, process.env.APP_ROOT)
  : path.resolve(siteRoot, '..');

/** Run the checker in a working directory and return its exit code and output. */
function run(args, cwd) {
  const result = spawnSync(process.execPath, [checker, ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

/** Create a throwaway site root with a private copy of the app entries. */
function tempSite(t, transform = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'entries-check-'));
  const apps = path.join(dir, 'src', 'data', 'apps');
  fs.mkdirSync(apps, { recursive: true });
  const source = path.join(siteRoot, 'src', 'data', 'apps');
  for (const name of fs.readdirSync(source)) {
    fs.copyFileSync(path.join(source, name), path.join(apps, name));
  }
  transform(apps);
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('the real tree verifies', () => {
  const result = run(['--apps-root', appRoot], siteRoot);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /Facts verified: \d+ entry claims/);
});

test('a missing checkout is skipped when --require-all is absent', (t) => {
  // An empty apps root makes every probe skip, and no wikis directory is the
  // same state a fresh clone is in before the build fetches them.
  const apps = fs.mkdtempSync(path.join(os.tmpdir(), 'entries-empty-'));
  t.after(() => fs.rmSync(apps, { recursive: true, force: true }));
  const result = run(['--apps-root', apps], siteRoot);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /SKIP /);
});

test('a missing checkout fails under --require-all', (t) => {
  const apps = fs.mkdtempSync(path.join(os.tmpdir(), 'entries-empty-'));
  t.after(() => fs.rmSync(apps, { recursive: true, force: true }));
  const result = run(['--apps-root', apps, '--require-all'], siteRoot);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /was required but is not checked out/);
});

test('an unfetched wiki copy fails under --require-all', (t) => {
  // The temporary cwd has no wikis/, so the wiki probes cannot run.
  const site = tempSite(t);
  const result = run(['--apps-root', appRoot, '--require-all'], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /was required but is not fetched/);
});

test('an entry that disappears fails its probes', (t) => {
  const site = tempSite(t, (apps) => fs.rmSync(path.join(apps, 'cyberpaste.json')));
  const result = run(['--apps-root', appRoot], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /entry file is missing/);
});

test('an unbacked accent tint count fails the appearance probe', (t) => {
  const site = tempSite(t, (apps) => {
    const file = path.join(apps, 'cybermanager.json');
    const entry = JSON.parse(fs.readFileSync(file, 'utf8'));
    // The HEAD probe intentionally prefers the development claim when present.
    const feature = (entry.developmentFeatures ?? []).find((item) => /accent tints/i.test(item.en))
      ?? entry.features.find((item) => /accent tints/i.test(item.en));
    assert.ok(feature, 'appearance claim must exist');
    const changed = feature.en.replace('ten accent tints', 'nine accent tints');
    assert.notEqual(changed, feature.en, 'fixture must introduce an incorrect count');
    feature.en = changed;
    fs.writeFileSync(file, JSON.stringify(entry, null, 2));
  });
  const result = run(['--apps-root', appRoot], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /says 3, 9, the app has 3, 10/);
});

test('an unbacked draft-card accent tint count fails the appearance probe', (t) => {
  const site = tempSite(t, (apps) => {
    const file = path.join(apps, 'cyberfiles.json');
    const entry = JSON.parse(fs.readFileSync(file, 'utf8'));
    const feature = entry.features.find((item) => /accent tints/i.test(item.en));
    feature.en = feature.en.replace('ten accent tints', 'nine accent tints');
    fs.writeFileSync(file, JSON.stringify(entry, null, 2));
  });
  const result = run(['--apps-root', appRoot], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /cyberfiles: .*says 3, 9, the app has 3, 10/);
});

test('an unbacked draft-card language count fails the appearance probe', (t) => {
  const site = tempSite(t, (apps) => {
    const file = path.join(apps, 'cyberfiles.json');
    const entry = JSON.parse(fs.readFileSync(file, 'utf8'));
    const feature = entry.features.find((item) => /interface languages/i.test(item.en));
    feature.en = feature.en.replace('Six interface languages', 'Five interface languages');
    fs.writeFileSync(file, JSON.stringify(entry, null, 2));
  });
  const result = run(['--apps-root', appRoot], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /says 5, the app has 6/);
});

test('an unbacked language count fails the absence rule', (t) => {
  const site = tempSite(t, (apps) => {
    const file = path.join(apps, 'cyberpaste.json');
    const entry = JSON.parse(fs.readFileSync(file, 'utf8'));
    entry.highlights[0].text.en = 'Code with 100+ language highlighting, preserved HTML/RTF.';
    fs.writeFileSync(file, JSON.stringify(entry, null, 2));
  });
  const result = run(['--apps-root', appRoot], site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /the highlighter exposes no language count/);
});
