/**
 * Cross-check the facts in src/data/apps/*.json against the app repositories.
 *
 * The app pages make numeric claims ("20 skins", "5 accent colors", "300 clips
 * by default"). Those numbers live in the apps' source, and this site depends on
 * sibling checkouts of those repositories, so a claim can go stale without
 * anything in this repository changing. The recent audit found two such cases
 * (a calendar "statistics" line and a 15% auto-fade) by hand, which is exactly
 * the kind of review this replaces for the numbers.
 *
 * Each probe names a claim pattern in the entry's English features, a file in
 * the sibling repository, and the expression that derives the true value. A
 * probe whose derivation no longer matches its source pattern fails loudly
 * instead of skipping: a changed constant name is a broken probe, not a pass.
 *
 * Only numeric claims are checked. Prose, UI label wording and screenshot
 * captions still need a human read.
 *
 * Usage: node scripts/check-app-entries.mjs [--verbose]
 * Sibling repositories are looked up at `..\\<App>` next to this checkout. When
 * one is missing the app is skipped and the skip is printed, so a CI build of
 * this repository alone reports coverage honestly instead of a silent pass.
 */
import fs from 'node:fs';
import path from 'node:path';

const verbose = process.argv.includes('--verbose');
const entriesDir = path.join('src', 'data', 'apps');
const appRoot = path.resolve('..');

/** Repository directory for each slug, as checked out beside this project. */
const REPO_DIRS = {
  cyberclock: 'CyberClock',
  cybertray: 'CyberTray',
  cyberlauncher: 'CyberLauncher',
  cybermanager: 'CyberManager',
  cybernotes: 'CyberNotes',
  cyberpaste: 'CyberPaste',
  cyberviewer: 'CyberViewer',
  cybersnap: 'CyberSnap',
};

/** Read a sibling file, or null when that repository is absent. */
function readSibling(appDir, relative) {
  const file = path.join(appRoot, appDir, relative);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/** Count matches; a probe whose pattern stops matching fails on null. */
function count(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function matchNumber(text, pattern, group = 1) {
  const match = text.match(pattern);
  return match ? Number(match[group]) : null;
}

function featureOf(entry, claim) {
  // Numbered claims appear in the features list or in the highlights, depending
  // on the entry. Both are prose the page renders, so both are checked.
  for (const section of [entry.features ?? [], entry.highlights ?? []]) {
    for (const item of section) {
      const text = typeof item === 'string' ? item : item.en ?? item.text?.en;
      if (text && claim.test(text)) return { en: text };
    }
  }
  return null;
}

/**
 * Probe definitions. `claim` matches the English sentence; `derive` returns the
 * true value(s) from the sibling sources, or null when the pattern changed.
 */
const PROBES = [
  {
    slug: 'cyberclock',
    claims: [
      {
        claim: /(\d+) selectable analog dial designs/i,
        derive() {
          const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
          return Object.keys(catalog).filter((key) => /^settings\.appearance\.dial(Classic|Minimal|Segments|Hud|Quantum|Chrono|Matrix|Reactor|Circuit|GemCrown)$/.test(key)).length;
        },
      },
      {
        claim: /(\d+) skins/i,
        derive() {
          const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
          return Object.keys(catalog).filter((key) => /^settings\.mini\.skin\.\d+$/.test(key)).length;
        },
      },
      {
        claim: /(\w+) recorded soundscapes/i,
        derive() {
          const dir = path.join(appRoot, 'CyberClock', 'src', 'assets', 'sounds');
          if (!fs.existsSync(dir)) return null;
          return fs.readdirSync(dir).filter((name) => name.endsWith('.mp3')).length;
        },
      },
      {
        claim: /(\w+) synthesized sounds/i,
        derive() {
          const html = readSibling('CyberClock', 'src/main/index.html');
          const engine = readSibling('CyberClock', 'src/shared/audio-engine.js');
          if (!html || !engine) return null;
          const select = html.match(/<select id="alarm-edit-sound"[\s\S]*?<\/select>/);
          if (!select) return null;
          const chimes = count(select[0], /<option value="chime-[^"]+"/g);
          const block = engine.match(/const ALARM_VOICES = \{([\s\S]*?)\n\};/);
          if (!block) return null;
          return chimes + count(block[1], /^ {2}'[^']+':/gm);
        },
      },
    ],
  },
  {
    slug: 'cybertray',
    claims: [
      {
        claim: /(\d+) accent colors/i,
        derive() {
          const panel = readSibling('CyberTray', 'src/components/SettingsPanel.tsx');
          if (!panel) return null;
          const start = panel.indexOf('Presets de Color');
          const end = panel.indexOf('].map((preset)', start);
          if (start === -1 || end === -1) return null;
          return count(panel.slice(start, end), /\{ id: '[a-z]+', name: translate\('preset_/g);
        },
      },
    ],
  },
  {
    slug: 'cyberlauncher',
    claims: [
      {
        claim: /\((\d+) copies kept by default\)/i,
        derive() {
          const source = readSibling('CyberLauncher', 'shared/backup.ts');
          return source ? matchNumber(source, /DEFAULT_AUTO_BACKUP_KEEP\s*=\s*(\d+)/) : null;
        },
      },
    ],
  },
  {
    slug: 'cybermanager',
    claims: [
      {
        claim: /(\d+)-command history/i,
        derive() {
          const source = readSibling('CyberManager', 'src/CyberManager.Common/Settings/AppSettings.cs');
          return source ? matchNumber(source, /MaxRecentTasks\s*=\s*(\d+)/) : null;
        },
      },
    ],
  },
  {
    slug: 'cybernotes',
    claims: [
      {
        claim: /floating notes in (\d+) vibrant colors/i,
        derive() {
          const panel = readSibling('CyberNotes', 'src/components/SettingsModal.tsx');
          if (!panel) return null;
          return new Set([...panel.matchAll(/stickyColors\.([a-z]+)/g)].map((match) => match[1])).size;
        },
      },
    ],
  },
  {
    slug: 'cyberpaste',
    claims: [
      {
        claim: /(\d+) clips by default, configurable up to ([\d,]+)/i,
        derive() {
          const models = readSibling('CyberPaste', 'src-tauri/src/models.rs');
          const panel = readSibling('CyberPaste', 'frontend/src/components/SettingsPanel.tsx');
          if (!models || !panel) return null;
          return [
            matchNumber(models, /max_items:\s*(\d+)/),
            matchNumber(panel, /max="(\d+)"/),
          ];
        },
      },
    ],
  },
  {
    slug: 'cyberviewer',
    claims: [
      {
        claim: /Zoom from (\d+)% to (\d+)%/i,
        derive() {
          const source = readSibling('CyberViewer', 'js/app.js');
          if (!source) return null;
          const min = matchNumber(source, /ZOOM_MIN\s*=\s*([\d.]+)/);
          const max = matchNumber(source, /ZOOM_MAX\s*=\s*(\d+)/);
          if (min === null || max === null) return null;
          return [Math.round(min * 100), Math.round(max * 100)];
        },
      },
      {
        claim: /(\d+)-band equalizer, (\w+) presets/i,
        derive() {
          const engine = readSibling('CyberViewer', 'js/audio-engine.js');
          const html = readSibling('CyberViewer', 'CyberViewer.html');
          if (!engine || !html) return null;
          const bands = engine.match(/const bands = Object\.freeze\(\[([^\]]+)\]\)/);
          if (!bands) return null;
          const select = html.match(/<select id="audio-equalizer-preset"[\s\S]*?<\/select>/);
          if (!select) return null;
          const presets = count(select[0], /<option value="(?!custom)[^"]+"/g);
          return [count(bands[1], /\d+/g), presets];
        },
      },
    ],
  },
  {
    slug: 'cybersnap',
    claims: [
      {
        claim: /(\w+) complete interface languages/i,
        derive() {
          const source = readSibling('CyberSnap', 'src/CyberSnap/Services/LocalizationService.cs');
          if (!source) return null;
          const block = source.match(/BuiltInLanguages\s*=\s*\[([\s\S]*?)\n\s*\];/);
          return block ? count(block[1], /^\s*new\(/gm) : null;
        },
      },
      {
        claim: /\(1\.25×–(\d+)×\)/i,
        derive() {
          const source = readSibling('CyberSnap', 'src/CyberSnap/Capture/ZoomViewport.cs');
          return source ? matchNumber(source, /MaximumZoom\s*=\s*(\d+)/) : null;
        },
      },
    ],
  },
];

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, twelve: 12, twenty: 20,
};

/** Turn a captured token into a number, accepting "six" and "twenty". */
function asNumber(token) {
  if (token === undefined) return null;
  const word = NUMBER_WORDS[String(token).toLowerCase()];
  if (word !== undefined) return word;
  return Number(String(token).replace(/,/g, ''));
}

const problems = [];
let checked = 0;
let skipped = 0;

for (const probe of PROBES) {
  const entryFile = path.join(entriesDir, `${probe.slug}.json`);
  if (!fs.existsSync(entryFile)) {
    problems.push(`${probe.slug}: entry file is missing`);
    continue;
  }
  const entry = JSON.parse(fs.readFileSync(entryFile, 'utf8'));
  const repoDir = REPO_DIRS[probe.slug];
  const missingDir = !repoDir || !fs.existsSync(path.join(appRoot, repoDir));
  if (missingDir) {
    skipped += probe.claims.length;
    console.log(`SKIP ${probe.slug}: ../${repoDir ?? probe.slug} is not checked out`);
    continue;
  }
  for (const { claim, derive } of probe.claims) {
    const feature = featureOf(entry, claim);
    if (!feature) {
      problems.push(`${probe.slug}: no English feature matches ${claim}; update the probe or the entry`);
      continue;
    }
    const documented = [...feature.en.matchAll(new RegExp(claim.source, 'gi'))][0]
      ?.slice(1)
      .map(asNumber);
    const actual = derive();
    if (actual === null || actual === undefined) {
      problems.push(`${probe.slug}: cannot derive "${claim}" from the app source; the probe pattern is stale`);
      continue;
    }
    const expected = Array.isArray(actual) ? actual : [actual];
    if (!documented || documented.some((value) => value === null || !Number.isFinite(value))) {
      problems.push(`${probe.slug}: documented value for "${claim}" is not a number: ${feature.en}`);
      continue;
    }
    const equal = expected.length === documented.length && expected.every((value, index) => value === documented[index]);
    checked++;
    if (!equal) {
      problems.push(`${probe.slug}: "${feature.en}" says ${documented.join(', ')}, the app has ${expected.join(', ')}`);
    } else if (verbose) {
      console.log(`OK ${probe.slug}: ${expected.join(', ')} — ${feature.en.slice(0, 70)}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Entry facts check FAILED (${checked} checked, ${skipped} skipped):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('Update the entry, or the probe if the app truly changed.');
  process.exit(1);
}
console.log(`Entry facts verified: ${checked} numeric claims, ${skipped} skipped (missing checkouts).`);
