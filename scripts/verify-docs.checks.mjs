/**
 * Edge-case tests for verify-docs.mjs.
 *
 * The first-run wiki guard is a build failure path that a green build never
 * exercises. Each case runs the real verifier against a throwaway site root
 * with a minimal app card, wiki pages and screenshot log: aligned sections
 * pass, while a missing page, missing or duplicate heading, empty section,
 * step-count mismatch or draft app follow the documented rules.
 *
 * Run with: node --test scripts/verify-docs.checks.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const verifier = path.join(scriptsDir, 'verify-docs.mjs');

const EN_PAGE = `# Installation & Setup

## First run

Pick the options that fit your setup.

1. Welcome
2. Setup
3. Ready

## Building from Source
`;

const ES_PAGE = `# Instalación y configuración

## Primer arranque

Elige las opciones que mejor se adapten a tu equipo.

1. Bienvenida
2. Configuración
3. Listo

## Compilar desde el código fuente
`;

function wikiPair(en = EN_PAGE, es = ES_PAGE, slug = 'testapp') {
  return {
    [`${slug}/Installation-and-Setup.md`]: en,
    [`${slug}/Installation-and-Setup-es.md`]: es,
  };
}

/** Create a throwaway site root with a minimal log, card and wiki copies. */
function tempSite(t, { cards = { 'testapp.json': { published: true } }, wikis = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-docs-'));
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'screenshots-log.md'), '# Screenshot log\n');
  const appsDir = path.join(dir, 'src', 'data', 'apps');
  fs.mkdirSync(appsDir, { recursive: true });
  for (const [name, card] of Object.entries(cards)) {
    fs.writeFileSync(path.join(appsDir, name), JSON.stringify(card, null, 2));
  }
  for (const [relative, content] of Object.entries(wikis)) {
    const target = path.join(dir, 'wikis', relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function run(site) {
  const result = spawnSync(process.execPath, [verifier], { cwd: site, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

test('aligned published wiki sections pass', (t) => {
  const site = tempSite(t, { wikis: wikiPair() });
  const result = run(site);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /First-run wiki sections verified: 1 published apps, EN\/ES headings and step counts aligned\./);
});

test('a published app missing a wiki page fails', (t) => {
  const site = tempSite(t, {
    wikis: { 'testapp/Installation-and-Setup.md': EN_PAGE },
  });
  const result = run(site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /wikis\/testapp\/Installation-and-Setup-es\.md: missing page for published app/);
});

test('a missing first-run heading fails', (t) => {
  const site = tempSite(t, {
    wikis: wikiPair(EN_PAGE, '# Instalación\n\nSin sección.\n'),
  });
  const result = run(site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /missing "## Primer arranque" heading/);
});

test('a duplicate first-run heading fails', (t) => {
  const site = tempSite(t, {
    wikis: wikiPair(`${EN_PAGE}\n## First run\n\n1. Extra\n`),
  });
  const result = run(site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /duplicate "## First run" heading/);
});

test('an empty first-run section fails', (t) => {
  const site = tempSite(t, {
    wikis: wikiPair('# Installation\n\n## First run\n\n---\n\n## Building\n'),
  });
  const result = run(site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /"## First run" section is empty/);
});

test('mismatched step counts fail', (t) => {
  const site = tempSite(t, {
    wikis: wikiPair(EN_PAGE, '# Instalación\n\n## Primer arranque\n\n1. Uno\n2. Dos\n\n## Compilación\n'),
  });
  const result = run(site);
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /first-run section has 3 steps, Spanish has 2/);
});

test('draft apps do not require wiki pages', (t) => {
  const site = tempSite(t, { cards: { 'testapp.json': { published: false } } });
  const result = run(site);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /First-run wiki sections verified: 0 published apps/);
});
