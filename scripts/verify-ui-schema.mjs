import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const ui = JSON.parse(fs.readFileSync(path.join(root, 'src/data/ui.json'), 'utf8'));
const config = fs.readFileSync(path.join(root, 'public/admin/config.yml'), 'utf8').replace(/\r\n/g, '\n');

function cmsKeys(lang) {
  const uiStart = config.indexOf('- name: ui');
  if (uiStart < 0) throw new Error('CMS config has no ui collection');

  const marker = `- name: ${lang}\n`;
  const start = config.indexOf(marker, uiStart);
  if (start < 0) throw new Error(`CMS config has no ${lang} UI block`);

  const nextLocale = config.indexOf('\n          - name: ', start + marker.length);
  const pagesStart = config.indexOf('\n  - name: pages', start);
  const end = nextLocale > -1 ? nextLocale : pagesStart;
  if (end < 0) throw new Error(`CMS config has no end for the ${lang} UI block`);

  const names = [...config.slice(start, end).matchAll(/- \{ name: (\w+),/g)].map((match) => match[1]);
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
  if (duplicates.length > 0) {
    throw new Error(`CMS config has duplicate ${lang} UI fields: ${[...new Set(duplicates)].join(', ')}`);
  }
  return new Set(names);
}

for (const lang of ['en', 'es']) {
  const expected = new Set(Object.keys(ui[lang]));
  const actual = cmsKeys(lang);
  const missing = [...expected].filter((key) => !actual.has(key));
  const extra = [...actual].filter((key) => !expected.has(key));

  if (missing.length > 0) {
    throw new Error(`CMS config is missing ${lang} UI fields: ${missing.join(', ')}`);
  }
  if (extra.length > 0) {
    throw new Error(`CMS config has stale ${lang} UI fields: ${extra.join(', ')}`);
  }
}

const enKeys = new Set(Object.keys(ui.en));
const esKeys = new Set(Object.keys(ui.es));
const localeOnly = [...enKeys].filter((key) => !esKeys.has(key)).concat([...esKeys].filter((key) => !enKeys.has(key)));
if (localeOnly.length > 0) {
  throw new Error(`ui.json locales are out of sync: ${[...new Set(localeOnly)].join(', ')}`);
}

console.log(`UI schema verified: ${enKeys.size} keys per locale, EN/ES aligned.`);
