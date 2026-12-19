/** Verify that every app page and docs page ships its official app icon as favicon. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const dist = path.join(root, 'dist');
const dataDir = path.join(root, 'src', 'data', 'apps');
const published = fs.readdirSync(dataDir)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8')))
  .filter((app) => app.published === true);

const expected = new Map();
for (const app of published) {
  assert(app.icon, `Published app ${app.slug} has no icon`);
  const iconPath = path.join(root, 'public', app.icon.replace(/^\/+/, ''));
  const { width, height } = await sharp(iconPath).metadata();
  assert(width && height, `No intrinsic size for ${app.slug} icon`);
  expected.set(app.slug, { href: app.icon, sizes: `${width}x${height}` });
}

function iconTags(html) {
  return [...html.matchAll(/<link\s+rel="icon"[^>]*>/g)].map((match) => match[0]);
}

function attr(tag, name) {
  return tag.match(new RegExp(`${name}="([^"]+)"`))?.[1];
}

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

const appIconHrefs = new Set([...expected.values()].map((icon) => icon.href));
let appPages = 0;
let docsPages = 0;
let otherPages = 0;

for (const relative of htmlFiles) {
  const html = fs.readFileSync(path.join(dist, relative), 'utf8');
  const tags = iconTags(html);
  const route = relative.match(/^(es\/)?(apps|docs)\/([^/]+)\//);
  const appSlug = route?.[3];

  if (appSlug && expected.has(appSlug)) {
    const icon = expected.get(appSlug);
    assert.equal(tags.length, 1, `${relative} must declare exactly one favicon, found ${tags.length}`);
    assert.equal(attr(tags[0], 'href'), icon.href, `${relative} must use ${icon.href} as favicon`);
    assert.equal(attr(tags[0], 'sizes'), icon.sizes, `${relative} favicon sizes must be ${icon.sizes}`);
    assert.equal(attr(tags[0], 'type'), 'image/png', `${relative} favicon must be PNG`);
    if (route[2] === 'apps') appPages += 1;
    else docsPages += 1;
    continue;
  }

  otherPages += 1;
  for (const tag of tags) {
    assert(!appIconHrefs.has(attr(tag, 'href') ?? ''), `${relative} must not use an app icon as favicon`);
  }
}

assert.equal(appPages, published.length * 2, 'Every published app needs an EN and an ES page');
assert(docsPages > 0, 'No documentation pages were checked');
console.log(`App favicons verified: ${appPages} app pages, ${docsPages} docs pages, ${otherPages} other pages.`);
