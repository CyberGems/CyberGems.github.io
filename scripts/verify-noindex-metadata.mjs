/** Ensure noindex pages do not advertise canonical or hreflang URLs. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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

let checked = 0;
for (const relative of htmlFiles) {
  const content = fs.readFileSync(path.join(dist, relative), 'utf8');
  if (!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(content)) continue;
  checked += 1;
  assert(!/<link\s+rel="canonical"/i.test(content), `${relative} is noindex but emits a canonical`);
  assert(!/<link\s+rel="alternate"[^>]*hreflang=/i.test(content), `${relative} is noindex but emits hreflang`);
}

assert(checked > 0, 'No noindex pages were checked');
console.log(`Noindex metadata verified: ${checked} pages.`);
