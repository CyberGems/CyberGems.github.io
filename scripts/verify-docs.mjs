/**
 * Screenshot log, app-card asset and first-run wiki guard.
 *
 * docs/screenshots-log.md is public and holds only the capture table plus
 * verifiable notes; the work plan and recapture recipes live in the excluded
 * docs/internal/screenshots-workplan.md, which this guard must never see
 * referenced from the log.
 *
 * Every row in the log that names a WebP file must point to a file that exists
 * and whose real pixel size and weight match the logged values. The app cards
 * must also reference images that exist in public/. Published apps must keep
 * a First run / Primer arranque section in both Installation-and-Setup wiki
 * pages with the same number of steps, so a new app cannot omit first-run docs.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const logPath = path.join(root, 'docs/screenshots-log.md');

function webpSize(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('not a WebP file');
  }
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (type === 'VP8X') {
      return { width: 1 + buffer.readUIntLE(data + 4, 3), height: 1 + buffer.readUIntLE(data + 7, 3) };
    }
    if (type === 'VP8 ') {
      const tag = data + 3;
      if (buffer[tag] !== 0x9d || buffer[tag + 1] !== 0x01 || buffer[tag + 2] !== 0x2a) {
        throw new Error('unsupported VP8 frame header');
      }
      return {
        width: buffer.readUInt16LE(tag + 3) & 0x3fff,
        height: buffer.readUInt16LE(tag + 5) & 0x3fff,
      };
    }
    if (type === 'VP8L') {
      if (buffer[data] !== 0x2f) throw new Error('unsupported VP8L header');
      const bits = buffer.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    offset = data + size + (size % 2);
  }
  throw new Error('no image dimensions found');
}

function firstRunSection(markdown, heading) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const headingLine = `## ${heading}`;
  const starts = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].trimEnd() === headingLine) starts.push(index);
  }
  if (starts.length === 0) return { error: `missing "${headingLine}" heading` };
  if (starts.length > 1) return { error: `duplicate "${headingLine}" heading` };
  let end = starts[0] + 1;
  while (end < lines.length && !/^#{1,2}\s/.test(lines[end])) end += 1;
  const body = lines.slice(starts[0] + 1, end);
  if (!body.some((line) => line.trim() && line.trim() !== '---')) {
    return { error: `"${headingLine}" section is empty` };
  }
  return {
    steps: body.filter((line) => /^(?:\d+\.|[-*])\s+/.test(line)).length,
  };
}

const log = readFileSync(logPath, 'utf8').replace(/\r\n/g, '\n');

// Internal process material stays out of the repository; the public log must
// not link back to it.
for (const localOnly of ['docs/internal/', 'docs/screenshots.md', 'docs/featured-images.md']) {
  if (log.includes(localOnly)) {
    errors.push(`screenshots-log.md: references local-only material (${localOnly})`);
  }
}
const rows = log
  .split('\n')
  .filter((line) => line.startsWith('|'))
  .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
  .filter((cells) => cells.length >= 12 && cells[7]?.includes('.webp'));

let checked = 0;
let localOnlyDrafts = 0;
for (const cells of rows) {
  const [app, view, lang, , , scale, , fileCell, weightCell] = cells;
  const file = fileCell.replace(/`/g, '');
  const absolute = path.join(root, file);
  if (!existsSync(absolute)) {
    // Draft screenshots stay local until the app gets a public page; the rows
    // still document the pair, so they are skipped rather than failed.
    if (file.replace(/\\/g, '/').startsWith('docs/draft-screenshots/')) {
      localOnlyDrafts += 1;
      continue;
    }
    errors.push(`screenshots-log.md: ${app} ${view} (${lang}) points to a missing file: ${file}`);
    continue;
  }
  checked += 1;

  const size = webpSize(readFileSync(absolute));
  const expected = scale.match(/\((\d+)x(\d+)\)/);
  if (expected) {
    const [, width, height] = expected;
    if (size.width !== Number(width) || size.height !== Number(height)) {
      errors.push(
        `screenshots-log.md: ${app} ${view} (${lang}) logs ${width}x${height} but ${file} is ${size.width}x${size.height}`,
      );
    }
  } else {
    errors.push(`screenshots-log.md: ${app} ${view} (${lang}) has no (WxH) size in its scale column`);
  }

  const weight = weightCell.match(/^([\d.]+)\s*KB$/);
  if (!weight) {
    errors.push(`screenshots-log.md: ${app} ${view} (${lang}) has an unreadable weight: ${weightCell || '(empty)'}`);
    continue;
  }
  const actual = statSync(absolute).size / 1024;
  if (Math.abs(actual - Number(weight[1])) > 0.06) {
    errors.push(
      `screenshots-log.md: ${app} ${view} (${lang}) logs ${weight[1]} KB but ${file} is ${actual.toFixed(1)} KB`,
    );
  }
}

const appsDir = path.join(root, 'src/data/apps');
let assetCount = 0;
let firstRunApps = 0;
for (const name of readdirSync(appsDir).filter((entry) => entry.endsWith('.json'))) {
  const card = JSON.parse(readFileSync(path.join(appsDir, name), 'utf8'));
  const files = [];
  if (card.screenshot && typeof card.screenshot === 'object') {
    files.push(...Object.values(card.screenshot));
  }
  for (const entry of card.gallery ?? []) {
    if (entry?.file && typeof entry.file === 'object') {
      const galleryFiles = Object.values(entry.file);
      files.push(...galleryFiles);
      // Gallery items declare their theme so the page can group and filter them.
      // A light or gray capture whose file name says so must carry the matching
      // theme tag; a missing tag would silently file it with the dark views.
      if (entry.theme !== undefined && !['dark', 'light', 'gray'].includes(entry.theme)) {
        errors.push(`src/data/apps/${name}: gallery entry has an unknown theme: ${entry.theme}`);
      }
      for (const file of galleryFiles) {
        if (typeof file !== 'string') continue;
        const themed = file.match(/-(light|gray)[-.]/i);
        if (themed && entry.theme !== themed[1].toLowerCase()) {
          errors.push(
            `src/data/apps/${name}: gallery entry ${file} must declare "theme": "${themed[1].toLowerCase()}" (got ${entry.theme ?? 'none'})`,
          );
        }
      }
    }
  }
  for (const file of files.filter((value) => typeof value === 'string' && value.startsWith('/'))) {
    assetCount += 1;
    if (!existsSync(path.join(root, 'public', file))) {
      errors.push(`src/data/apps/${name}: image not found in public: ${file}`);
    }
  }

  if (card.published === true) {
    const slug = name.replace(/\.json$/, '');
    const pages = [
      { file: 'Installation-and-Setup.md', heading: 'First run' },
      { file: 'Installation-and-Setup-es.md', heading: 'Primer arranque' },
    ];
    const stepCounts = [];
    for (const { file, heading } of pages) {
      const relative = `wikis/${slug}/${file}`;
      const absolute = path.join(root, 'wikis', slug, file);
      if (!existsSync(absolute)) {
        errors.push(`${relative}: missing page for published app`);
        stepCounts.push(null);
        continue;
      }
      const result = firstRunSection(readFileSync(absolute, 'utf8'), heading);
      if (result.error) {
        errors.push(`${relative}: ${result.error}`);
        stepCounts.push(null);
      } else {
        stepCounts.push(result.steps);
      }
    }
    if (stepCounts[0] !== null && stepCounts[1] !== null) {
      if (stepCounts[0] !== stepCounts[1]) {
        errors.push(
          `wikis/${slug}/Installation-and-Setup.md: first-run section has ${stepCounts[0]} steps, Spanish has ${stepCounts[1]}`,
        );
      } else {
        firstRunApps += 1;
      }
    }
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(`::error::${error}`);
  process.exit(1);
}

const publishedRows = rows.filter((cells) => cells[11] === 'publicada').length;
const draftRows = rows.length - publishedRows;

console.log(
  `Screenshot log verified: ${rows.length} rows (${publishedRows} published, ${draftRows} draft), ${checked} WebP files and ${assetCount} app-card images match their files${localOnlyDrafts ? `, ${localOnlyDrafts} draft files local-only` : ''}.`,
);
console.log(
  `First-run wiki sections verified: ${firstRunApps} published apps, EN/ES headings and step counts aligned.`,
);
