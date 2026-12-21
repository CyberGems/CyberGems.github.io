/** Ensure every canonical page points x-default at its English twin. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const site = 'https://cybergems.org';
const dist = path.join(process.cwd(), 'dist');
const htmlFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(target);
      continue;
    }
    if (entry.name.endsWith('.html')) htmlFiles.push(path.relative(dist, target).replaceAll('\\', '/'));
  }
}
walk(dist);

const alternate = (content, lang) => {
  const match = content.match(new RegExp(`<link\\s+rel="alternate"\\s+hreflang="${lang}"\\s+href="([^"]+)"`, 'i'));
  return match ? match[1] : null;
};

let checked = 0;
for (const relative of htmlFiles) {
  const content = fs.readFileSync(path.join(dist, relative), 'utf8');
  const canonicalMatch = content.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonicalMatch) continue;
  checked += 1;

  const canonical = canonicalMatch[1];
  const en = alternate(content, 'en');
  const es = alternate(content, 'es');
  const xDefault = alternate(content, 'x-default');

  assert(en, `${relative} has no en alternate`);
  assert(es, `${relative} has no es alternate`);
  assert(xDefault, `${relative} has no x-default alternate`);
  assert.equal(xDefault, en, `${relative} x-default (${xDefault}) is not the EN alternate (${en})`);

  const url = new URL(canonical);
  assert.equal(url.origin, site, `${relative} canonical is not on ${site}`);
  const isSpanish = url.pathname === '/es/' || url.pathname.startsWith('/es/');
  const enPath = isSpanish ? url.pathname.replace(/^\/es/, '') || '/' : url.pathname;
  const esPath = isSpanish ? url.pathname : `/es${url.pathname}`;
  assert.equal(en, new URL(enPath, site).href, `${relative} en alternate is wrong`);
  assert.equal(es, new URL(esPath, site).href, `${relative} es alternate is wrong`);

  assert(
    !/<link\s+rel="preconnect"[^>]*api\.github\.com/i.test(content),
    `${relative} still preconnects to api.github.com`,
  );
}

assert(checked > 0, 'No canonical pages were checked');
console.log(`Hreflang verified: ${checked} pages.`);
