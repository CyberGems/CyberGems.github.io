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
// CI passes --require-all: a skipped probe there means a repository was not
// cloned or a wiki was not fetched, which must fail instead of reporting
// "verified, 0 checked" for a job that was supposed to cover everything.
const requireAll = process.argv.includes('--require-all');
const entriesDir = path.join('src', 'data', 'apps');

// The sibling repositories can sit beside this checkout (Carlos's machine) or
// in a directory CI fills with clones (`--apps-root`). Both are supported so the
// same script runs unchanged in a workflow.
const appsRootIndex = process.argv.indexOf('--apps-root');
const appRoot = appsRootIndex === -1
  ? path.resolve('..')
  : path.resolve(process.argv[appsRootIndex + 1] ?? '..');

// The wiki check reads the fetched copies the build already produces. Running
// it after `npm run build` avoids a second checkout of every wiki repository.
const wikisDir = path.join('wikis');

/** Repository directory for each slug, as checked out beside this project. */
const REPO_DIRS = {
  cyberclock: 'CyberClock',
  cyberwall: 'CyberWall',
  cybertray: 'CyberTray',
  cyberlauncher: 'CyberLauncher',
  cybermanager: 'CyberManager',
  cybernotes: 'CyberNotes',
  cyberpaste: 'CyberPaste',
  cyberfiles: 'CyberFiles',
  cyberpdf: 'CyberPDF',
  cybergo: 'CyberGo',
  cyberwords: 'CyberWords',
  cyberviewer: 'CyberViewer',
  cybersnap: 'CyberSnap',
};

/** Read a sibling file, or null when that repository is absent. */
function readSibling(appDir, relative) {
  const file = path.join(appRoot, appDir, relative);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/** Read an English wiki page from the fetched copy, or null when absent. */
function readWiki(dir, page) {
  const file = path.join(wikisDir, dir, `${page}.md`);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/** Count matches; a probe whose pattern stops matching fails on null. */
function count(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function matchNumber(text, pattern, group = 1) {
  const match = text.match(pattern);
  // Reuse the claim normalizer so a source constant written as 25_000 reads the
  // same way as the page's "25,000".
  return match ? asNumber(match[group]) : null;
}

/** Count the values of a theme enum, ignoring comments, or null when the shape changes. */
function countThemeFaces(source, enumName = 'AppTheme') {
  if (!source) return null;
  const match = source.match(new RegExp(`enum\\s+${enumName}\\s*\\{([\\s\\S]*?)\\}`));
  if (!match) return null;
  const body = match[1]
    .replace(/\/\/\/?.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const values = body.split(',').map((value) => value.trim()).filter(Boolean);
  return values.length || null;
}

/** Count Entry("id", ...) rows in the AccentTints.All table. */
function countAccentTints(source) {
  if (!source) return null;
  const block = source.match(/public static readonly Tint\[\]\s+All\s*=\s*\[([\s\S]*?)\];/);
  return block ? count(block[1], /\bEntry\("/g) : null;
}

/** Count identifiers in a C# IReadOnlyList<string> All = [...] list. */
function countStringListAll(source) {
  if (!source) return null;
  const block = source.match(/IReadOnlyList<string>\s+All\s*=\s*\[([\s\S]*?)\];/);
  if (!block) return null;
  const values = block[1].split(',').map((value) => value.trim()).filter(Boolean);
  return values.length || null;
}

/** Count ids in a TypeScript TINT_IDS = [...] as const list. */
function countTintIds(source) {
  if (!source) return null;
  const block = source.match(/TINT_IDS\s*=\s*\[([\s\S]*?)\]\s*as const;/);
  return block ? count(block[1], /'[a-z]+'/g) : null;
}

/** Count theme ids in CyberGo's THEMES array. */
function countGoThemes(source) {
  if (!source) return null;
  const block = source.match(/export const THEMES[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
  return block ? count(block[1], /\bid:\s*'[a-z]+'/g) : null;
}

/** Count faces in a TypeScript AppTheme string union. */
function countThemeUnion(source) {
  if (!source) return null;
  const block = source.match(/export type AppTheme\s*=\s*([^;]+);/);
  return block ? count(block[1], /'[a-z]+'/g) : null;
}

function themeFaceCount(appDir, appName) {
  return countThemeFaces(readSibling(appDir, `src/${appName}.Common/Settings/AppSettings.cs`));
}

function accentTintCount(appDir, appName) {
  return countAccentTints(readSibling(appDir, `src/${appName}.UI/Services/AccentTints.cs`));
}

function featureOf(entry, claim) {
  // This probe reads app HEAD: prefer a matching development claim to its
  // released counterpart, which may intentionally describe an older build.
  for (const section of [entry.developmentFeatures ?? [], entry.features ?? [], entry.highlights ?? []]) {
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
      {
        claim: /(\d+) accent tints/i,
        derive() {
          const source = readSibling('CyberClock', 'src/shared/tint.js');
          if (!source) return null;
          const block = source.match(/const PRESETS = \[([\s\S]*?)\n    \];/);
          return block ? count(block[1], /\{ id: "[a-z]+",\s+seed:/g) : null;
        },
      },
      {
        claim: /to (\d+)%, (\d+)% or (\d+)% after (\d+) or (\d+) seconds, or (\d+)% after (\d+) seconds/i,
        derive: 'cyberclock-fade-presets',
      },
    ],
  },
  {
    slug: 'cyberwall',
    claims: [
      {
        claim: /(\w+) themes \(CyberWall, Gray and Light\) with (\w+) accent tints/i,
        derive: 'cyberwall-appearance',
      },
    ],
  },
  {
    slug: 'cybertray',
    claims: [
      {
        claim: /(\d+) accent colors/i,
        derive() {
          const panel = readSibling('CyberTray', 'src/components/SettingsAppearanceTab.tsx');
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
      {
        claim: /an interface in (\w+) languages/i,
        derive() {
          const source = readSibling('CyberManager', 'src/CyberManager.Common/I18n/Languages.cs');
          if (!source) return null;
          const block = source.match(/public static IReadOnlyList<Lang> All \{ get; \} =\s*\[([^\]]+)\]/);
          return block ? block[1].split(',').filter((name) => name.trim()).length : null;
        },
      },
      {
        claim: /(\d+) ms activity/i,
        derive() {
          const collector = readSibling('CyberManager', 'src/CyberManager.Core/Engine/DiskMetricsCollector.cs');
          return collector ? matchNumber(collector, /SampleInterval\s*=\s*TimeSpan\.FromMilliseconds\((\d+)\)/) : null;
        },
      },
      {
        claim: /(\w+) themes \(CyberManager, Gray and Light\) with (\w+) accent tints/i,
        derive: 'cybermanager-appearance',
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
      {
        claim: /in all (\w+) interface languages/i,
        derive() {
          const registry = readSibling('CyberPaste', 'frontend/src/i18n/languages.json');
          return registry ? JSON.parse(registry).languages.length : null;
        },
      },
    ],
  },
  {
    slug: 'cybergo',
    claims: [
      {
        claim: /(\w+) themes \(CyberGo, Gray and Light\) with (\w+) accent tints/i,
        derive: 'cybergo-appearance',
      },
      {
        claim: /in any of the (\w+) languages/i,
        derive() {
          const registry = readSibling('CyberGo', 'shared/languages.json');
          return registry ? Object.keys(JSON.parse(registry).languages).length : null;
        },
      },
    ],
  },
  {
    slug: 'cyberwords',
    claims: [
      {
        claim: /Interface in (\w+) languages/i,
        derive() {
          const registry = readSibling('CyberWords', 'frontend/src/i18n/languages.json');
          return registry ? JSON.parse(registry).languages.length : null;
        },
      },
      {
        claim: /(\w+) theme faces \(CyberWords, Gray and Light\)/i,
        derive: 'cyberwords-theme-faces',
      },
      {
        claim: /(\w+) accent tints/i,
        derive: 'cyberwords-accent-tints',
      },
    ],
  },
  {
    slug: 'cyberfiles',
    claims: [
      {
        claim: /(\w+) themes \(CyberFiles, Gray and Light\) with (\w+) accent tints/i,
        derive: 'cyberfiles-appearance',
      },
      {
        claim: /(\w+) interface languages/i,
        derive() {
          const registry = readSibling('CyberFiles', 'src/locales/languages.json');
          return registry ? JSON.parse(registry).languages.length : null;
        },
      },
    ],
  },
  {
    slug: 'cyberpdf',
    claims: [
      {
        claim: /live switching between (\w+) languages/i,
        derive() {
          const source = readSibling('CyberPDF', 'src/CyberPDF.Common/I18n/Languages.cs');
          if (!source) return null;
          const block = source.match(/public static IReadOnlyList<Lang> All \{ get; \} =\s*\[([^\]]+)\]/);
          return block ? block[1].split(',').filter((name) => name.trim()).length : null;
        },
      },
      {
        claim: /(\w+) themes \(Default, Gray and Light\) with (\w+) accent tints/i,
        derive: 'cyberpdf-appearance',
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

/** Regex alternation of the accepted number words, longest first. */
const WORD_ALTERNATION = Object.keys(NUMBER_WORDS)
  .sort((a, b) => b.length - a.length)
  .join('|');

/** Every string value in an entry, including nested localized blocks. */
function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, out);
  else if (value && typeof value === 'object') for (const item of Object.values(value)) collectStrings(item, out);
  return out;
}

/**
 * Absence probes: claims that must stay out of an entry because no derivation
 * can back them. CyberPaste highlights code through syntect's default pack,
 * which is a set of grammar definitions, not a language count the app exposes.
 * The entry therefore states the capability without a figure, and this probe
 * fails if a number comes back. `context` keeps the rule scoped: the six
 * interface languages are a different, backed claim.
 */
const ABSENCE_PROBES = [
  {
    slug: 'cyberpaste',
    reason: 'the highlighter exposes no language count; keep the number out',
    pattern: new RegExp(
      `\\b(\\d+|${WORD_ALTERNATION})\\+?\\s*(?:programming\\s+)?` +
      '(?:languages?|idiomas?|lenguajes?|langues?|sprachen|lingue|linguagens)\\b',
      'i',
    ),
    context: /highlight|resalt|syntax|sintaxis|surlign|hervorheb/i,
  },
];

/**
 * App README probes: each app repository documents its own counts, and those
 * READMEs are rendered on GitHub and linked from this site. They are checked
 * here because the same derivations already exist; the README sync guard only
 * compares English with Spanish, so a stale number survives there unnoticed.
 */
const README_PROBES = [
  {
    slug: 'cyberclock',
    claims: [
      { file: 'README.md', claim: /(\d+) skins/g, derive: 'cyberclock-skins' },
      { file: 'README.md', claim: /(\d+) designs/g, derive: 'cyberclock-dials' },
      {
        file: 'README.md',
        claim: new RegExp(`\\b(\\d+|${WORD_ALTERNATION})\\b recorded ambient soundscapes`, 'g'),
        derive: 'cyberclock-soundscapes',
      },
      {
        file: 'README.md',
        claim: new RegExp(`\\b(\\d+|${WORD_ALTERNATION})\\b synthesized (?:alarms|tones)`, 'g'),
        derive: 'cyberclock-tones',
      },
    ],
  },
  {
    slug: 'cyberwall',
    claims: [
      {
        file: 'README.md',
        claim: new RegExp(`\\b(\\d+|${WORD_ALTERNATION})\\b Accent Tints`, 'gi'),
        derive: 'cyberwall-accent-tints',
      },
    ],
  },
  {
    slug: 'cybermanager',
    claims: [
      { file: 'README.md', claim: /(\d+) Themes\b/gi, derive: 'cybermanager-theme-faces' },
      { file: 'README.md', claim: /(\d+) Accent Tints\b/gi, derive: 'cybermanager-accent-tints' },
    ],
  },
  {
    slug: 'cybertray',
    claims: [{ file: 'README.md', claim: /(\d+) accent colors/g, derive: 'cybertray-accents' }],
  },
  {
    slug: 'cybernotes',
    claims: [{ file: 'README.md', claim: /(\d+) themes[^\n]*?(\d+) accent colors/g, derive: 'cybernotes-themes-accents' }],
  },
  {
    slug: 'cyberviewer',
    claims: [{ file: 'README.md', claim: /(\d+)-band (?:graphic )?equalizer/g, derive: 'cyberviewer-bands' }],
  },
  {
    slug: 'cybersnap',
    claims: [
      {
        file: 'README.md',
        claim: /(\d+) Themes \+ System/g,
        derive: 'cybersnap-theme-faces',
      },
    ],
  },
  {
    slug: 'cyberpaste',
    claims: [
      {
        file: 'README.md',
        claim: /(\d+) Themes \+ System/g,
        derive: 'cyberpaste-theme-faces',
      },
    ],
  },
  {
    slug: 'cyberwords',
    claims: [
      {
        file: 'README.md',
        claim: /(\d+) themes \(CyberWords, Gray and Light\) plus System/g,
        derive: 'cyberwords-theme-faces',
      },
      {
        file: 'README.md',
        claim: new RegExp(`\\b(\\d+|${WORD_ALTERNATION})\\b accent tints`, 'gi'),
        derive: 'cyberwords-accent-tints',
      },
    ],
  },
];

/** Derivation registry, shared by the entry, wiki and README probes. */
const DERIVATIONS = {
  'cyberclock-skins': () => {
    const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
    return Object.keys(catalog).filter((key) => /^settings\.mini\.skin\.\d+$/.test(key)).length;
  },
  'cyberclock-dials': () => {
    const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
    return Object.keys(catalog).filter((key) => /^settings\.appearance\.dial(Classic|Minimal|Segments|Hud|Quantum|Chrono|Matrix|Reactor|Circuit|GemCrown)$/.test(key)).length;
  },
  'cyberclock-soundscapes': () => {
    const dir = path.join(appRoot, 'CyberClock', 'src', 'assets', 'sounds');
    if (!fs.existsSync(dir)) return null;
    return fs.readdirSync(dir).filter((name) => name.endsWith('.mp3')).length;
  },
  'cyberclock-tones': () => {
    const html = readSibling('CyberClock', 'src/main/index.html');
    const engine = readSibling('CyberClock', 'src/shared/audio-engine.js');
    if (!html || !engine) return null;
    const select = html.match(/<select id="alarm-edit-sound"[\s\S]*?<\/select>/);
    if (!select) return null;
    const chimes = count(select[0], /<option value="chime-[^"]+"/g);
    const block = engine.match(/const ALARM_VOICES = \{([\s\S]*?)\n\};/);
    return block ? chimes + count(block[1], /^ {2}'[^']+':/gm) : null;
  },
  // Mini Mode Auto-Fade has one opacity that exists only at the shorter delay,
  // so the claim cannot be a flat list. Both the entry and the wiki page use the
  // same shape: opacities available at every delay, the delays, the short-only
  // target, and that shorter delay again.
  'cyberclock-fade-presets': () => {
    const html = readSibling('CyberClock', 'src/main/index.html');
    if (!html) return null;
    const select = html.match(/<select id="s-mini-auto-fade"[\s\S]*?<\/select>/);
    if (!select) return null;
    const pairs = [...select[0].matchAll(/<option value="(\d+)_(\d+)"/g)]
      .map((match) => [Number(match[1]), Number(match[2])]);
    if (pairs.length === 0) return null;
    const seconds = [...new Set(pairs.map(([, time]) => time))].sort((a, b) => a - b);
    const byOpacity = new Map();
    for (const [opacity, time] of pairs) {
      if (!byOpacity.has(opacity)) byOpacity.set(opacity, new Set());
      byOpacity.get(opacity).add(time);
    }
    const everywhere = [...byOpacity]
      .filter(([, times]) => seconds.every((time) => times.has(time)))
      .map(([opacity]) => opacity)
      .sort((a, b) => b - a);
    const shortOnly = [...byOpacity]
      .filter(([, times]) => !seconds.every((time) => times.has(time)))
      .map(([opacity]) => opacity)
      .sort((a, b) => b - a);
    return [...everywhere, ...seconds, ...shortOnly, seconds[0]];
  },
  'cyberwall-theme-faces': () => themeFaceCount('CyberWall', 'CyberWall'),
  'cyberwall-accent-tints': () => accentTintCount('CyberWall', 'CyberWall'),
  'cyberwall-appearance': () => {
    const themes = themeFaceCount('CyberWall', 'CyberWall');
    const tints = accentTintCount('CyberWall', 'CyberWall');
    return themes === null || tints === null ? null : [themes, tints];
  },
  'cybermanager-theme-faces': () => themeFaceCount('CyberManager', 'CyberManager'),
  'cybermanager-accent-tints': () => accentTintCount('CyberManager', 'CyberManager'),
  'cybermanager-appearance': () => {
    const themes = themeFaceCount('CyberManager', 'CyberManager');
    const tints = accentTintCount('CyberManager', 'CyberManager');
    return themes === null || tints === null ? null : [themes, tints];
  },
  'cybertray-accents': () => {
    const panel = readSibling('CyberTray', 'src/components/SettingsAppearanceTab.tsx');
    if (!panel) return null;
    const start = panel.indexOf('Presets de Color');
    const end = panel.indexOf('].map((preset)', start);
    if (start === -1 || end === -1) return null;
    return count(panel.slice(start, end), /\{ id: '[a-z]+', name: translate\('preset_/g);
  },
  'cybernotes-themes-accents': () => {
    const themes = readSibling('CyberNotes', 'src/themes.ts');
    if (!themes) return null;
    const themeBlock = themes.match(/export const THEMES: ThemeColors\[\] = \[([\s\S]*?)\n\];/);
    const accentBlock = themes.match(/export const ACCENTS = \[([\s\S]*?)\] as const;/);
    if (!themeBlock || !accentBlock) return null;
    return [count(themeBlock[1], /id: '[a-z-]+'/g), count(accentBlock[1], /id: '[a-z-]+'/g)];
  },
  'cyberviewer-bands': () => {
    const engine = readSibling('CyberViewer', 'js/audio-engine.js');
    if (!engine) return null;
    const bands = engine.match(/const bands = Object\.freeze\(\[([^\]]+)\]\)/);
    return bands ? count(bands[1], /\d+/g) : null;
  },
  // CyberPaste ships three concrete faces (CyberPaste, Dark, Light). System is
  // a mode that resolves to CyberPaste or Light; counting it as a fourth face
  // is the wording mistake the README and wiki made.
  'cyberpaste-theme-faces': () => {
    const source = readSibling('CyberPaste', 'frontend/src/hooks/useTheme.ts');
    if (!source) return null;
    const block = source.match(/const THEME_CLASSES = \[([^\]]+)\]/);
    return block ? count(block[1], /'[a-z]+'/g) : null;
  },
  // CyberWords ships the same three faces as CyberPaste. "system" picks between
  // its own dark face and light, so it is a mode, not a fourth look.
  'cyberwords-theme-faces': () => {
    const source = readSibling('CyberWords', 'frontend/src/hooks/useTheme.ts');
    if (!source) return null;
    const block = source.match(/const THEME_CLASSES = \[([^\]]+)\]/);
    return block ? count(block[1], /'[a-z]+'/g) : null;
  },
  'cyberwords-accent-tints': () => {
    const source = readSibling('CyberWords', 'frontend/src/lib/tints.ts');
    return source ? countTintIds(source) : null;
  },
  'cybergo-theme-faces': () => countGoThemes(readSibling('CyberGo', 'src/themes.ts')),
  'cybergo-accent-tints': () => countTintIds(readSibling('CyberGo', 'src/lib/tints.ts')),
  'cybergo-appearance': () => {
    const themes = countGoThemes(readSibling('CyberGo', 'src/themes.ts'));
    const tints = countTintIds(readSibling('CyberGo', 'src/lib/tints.ts'));
    return themes === null || tints === null ? null : [themes, tints];
  },
  'cyberpdf-theme-faces': () => themeFaceCount('CyberPDF', 'CyberPDF'),
  'cyberpdf-accent-tints': () => countStringListAll(readSibling('CyberPDF', 'src/CyberPDF.Common/Settings/AppSettings.cs')),
  'cyberpdf-appearance': () => {
    const themes = themeFaceCount('CyberPDF', 'CyberPDF');
    const tints = countStringListAll(readSibling('CyberPDF', 'src/CyberPDF.Common/Settings/AppSettings.cs'));
    return themes === null || tints === null ? null : [themes, tints];
  },
  'cyberfiles-theme-faces': () => countThemeUnion(readSibling('CyberFiles', 'src/themes/ThemeContext.tsx')),
  'cyberfiles-accent-tints': () => countTintIds(readSibling('CyberFiles', 'src/themes/tints.ts')),
  'cyberfiles-appearance': () => {
    const themes = countThemeUnion(readSibling('CyberFiles', 'src/themes/ThemeContext.tsx'));
    const tints = countTintIds(readSibling('CyberFiles', 'src/themes/tints.ts'));
    return themes === null || tints === null ? null : [themes, tints];
  },
  // The app ships three concrete faces (CyberSnap, Grayscale, Light) plus a
  // System mode that follows Windows. System is a behaviour, not a fourth face,
  // and counting it is the mistake the docs made.
  'cybersnap-theme-faces': () => {
    const source = readSibling('CyberSnap', 'src/CyberSnap/Models/AppSettings.cs');
    if (!source) return null;
    const block = source.match(/enum AppThemeMode\s*\{([\s\S]*?)\}/);
    if (!block) return null;
    const faces = block[1]
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name && name !== 'System');
    return faces.length;
  },
};

/**
 * Wiki probes: the same claims appear on the documentation pages the site
 * renders from `wikis/`. Page files are English only; the `-es` variants are
 * structural mirrors and would double every failure. A probe lists the pages
 * where the claim is expected, so an unrelated edit to one page does not fail.
 */
const WIKI_PROBES = [
  {
    slug: 'cyberclock',
    dir: 'cyberclock',
    claims: [
      {
        pages: ['Home', 'Mini-Mode', 'Settings'],
        claim: /(\d+) (?:unique )?skins/gi,
        derive() {
          const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
          return Object.keys(catalog).filter((key) => /^settings\.mini\.skin\.\d+$/.test(key)).length;
        },
      },
      {
        pages: ['Home'],
        claim: /(\d+) selectable designs/gi,
        derive() {
          const catalog = JSON.parse(readSibling('CyberClock', 'src/shared/locales/en.json'));
          return Object.keys(catalog).filter((key) => /^settings\.appearance\.dial(Classic|Minimal|Segments|Hud|Quantum|Chrono|Matrix|Reactor|Circuit|GemCrown)$/.test(key)).length;
        },
      },
      {
        pages: ['Home', 'FAQ', 'Relaxation'],
        claim: /(\w+) recorded soundscapes/gi,
        derive() {
          const dir = path.join(appRoot, 'CyberClock', 'src', 'assets', 'sounds');
          if (!fs.existsSync(dir)) return null;
          return fs.readdirSync(dir).filter((name) => name.endsWith('.mp3')).length;
        },
      },
      {
        pages: ['Home', 'Alarms-and-Chimes'],
        claim: /(\w+) synthesized tones/gi,
        derive() {
          const html = readSibling('CyberClock', 'src/main/index.html');
          const engine = readSibling('CyberClock', 'src/shared/audio-engine.js');
          if (!html || !engine) return null;
          const select = html.match(/<select id="alarm-edit-sound"[\s\S]*?<\/select>/);
          if (!select) return null;
          const chimes = count(select[0], /<option value="chime-[^"]+"/g);
          const block = engine.match(/const ALARM_VOICES = \{([\s\S]*?)\n\};/);
          return block ? chimes + count(block[1], /^ {2}'[^']+':/gm) : null;
        },
      },
      {
        pages: ['Mini-Mode'],
        // The page bolds the values, so the separators allow the markup.
        claim: /(\d+)%\*{0,2}, \*{0,2}(\d+)%\*{0,2} and \*{0,2}(\d+)%\*{0,2} opacity after (\d+) or (\d+) seconds, or \*{0,2}(\d+)%\*{0,2} after (\d+) seconds/gi,
        derive: 'cyberclock-fade-presets',
      },
    ],
  },
  {
    slug: 'cyberwall',
    dir: 'cyberwall',
    claims: [
      {
        pages: ['Home'],
        claim: /(\w+) theme cards and (\w+) accent tints/gi,
        derive: 'cyberwall-appearance',
      },
    ],
  },
  {
    slug: 'cybertray',
    dir: 'cybertray',
    claims: [
      {
        pages: ['FAQ'],
        claim: /one of the (five|six|seven|four|three) accent colors/gi,
        derive() {
          const panel = readSibling('CyberTray', 'src/components/SettingsAppearanceTab.tsx');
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
    slug: 'cybernotes',
    dir: 'cybernotes',
    claims: [
      {
        pages: ['Home', 'Customization'],
        claim: /(\d+) (?:visual )?themes, (\d+) accent colors/gi,
        derive() {
          const themes = readSibling('CyberNotes', 'src/themes.ts');
          if (!themes) return null;
          const themeBlock = themes.match(/export const THEMES: ThemeColors\[\] = \[([\s\S]*?)\n\];/);
          const accentBlock = themes.match(/export const ACCENTS = \[([\s\S]*?)\] as const;/);
          if (!themeBlock || !accentBlock) return null;
          return [
            count(themeBlock[1], /id: '[a-z-]+'/g),
            count(accentBlock[1], /id: '[a-z-]+'/g),
          ];
        },
      },
    ],
  },
  {
    slug: 'cyberlauncher',
    dir: 'cyberlauncher',
    claims: [
      {
        pages: ['Backup'],
        claim: /(\d+) by default/gi,
        derive() {
          const source = readSibling('CyberLauncher', 'shared/backup.ts');
          return source ? matchNumber(source, /DEFAULT_AUTO_BACKUP_KEEP\s*=\s*(\d+)/) : null;
        },
      },
    ],
  },
  {
    slug: 'cybermanager',
    dir: 'cybermanager',
    claims: [
      {
        pages: ['How-Do-You-Use'],
        claim: /(\d+)-entry recent-task history/gi,
        derive() {
          const source = readSibling('CyberManager', 'src/CyberManager.Common/Settings/AppSettings.cs');
          return source ? matchNumber(source, /MaxRecentTasks\s*=\s*(\d+)/) : null;
        },
      },
      {
        pages: ['Home'],
        claim: /(\d+) themes and (\d+) accent tints/gi,
        derive: 'cybermanager-appearance',
      },
      {
        pages: ['Features'],
        claim: /(\w+) theme previews and (\w+) accent tint swatches/gi,
        derive: 'cybermanager-appearance',
      },
      {
        pages: ['Settings'],
        claim: /(\w+) accent tints/gi,
        derive: 'cybermanager-accent-tints',
      },
    ],
  },
  {
    slug: 'cyberpaste',
    dir: 'cyberpaste',
    claims: [
      {
        pages: ['Achievements-and-Progress'],
        claim: /([\d,]+) clips, the highest/gi,
        derive() {
          const source = readSibling('CyberPaste', 'src-tauri/src/progress.rs');
          if (!source) return null;
          // The highest ClipsCaptured milestone, not merely the first target in
          // the file: the list starts at 1 and would otherwise read as that.
          const targets = [...source.matchAll(
            /id: "clips_\d+"[\s\S]*?metric: AchievementMetric::ClipsCaptured[\s\S]*?target:\s*([\d_]+)/g,
          )].map((match) => asNumber(match[1]));
          return targets.length ? Math.max(...targets) : null;
        },
      },
    ],
  },
  {
    slug: 'cybersnap',
    dir: 'cybersnap',
    claims: [
      {
        pages: ['Home'],
        claim: /(\d+) themes plus System/gi,
        derive: 'cybersnap-theme-faces',
      },
    ],
  },
];

/** Turn a captured token into a number, accepting "six", "twenty" and 25_000. */
function asNumber(token) {
  if (token === undefined) return null;
  const word = NUMBER_WORDS[String(token).toLowerCase()];
  if (word !== undefined) return word;
  return Number(String(token).replace(/[,_]/g, ''));
}

const problems = [];
let checked = 0;
let skipped = 0;
let absenceChecked = 0;

/**
 * Apply the absence probes before the numeric ones. A locale string that names
 * a count the app cannot prove is a failure even though there is nothing to
 * compare it against.
 */
for (const probe of ABSENCE_PROBES) {
  const entryFile = path.join(entriesDir, `${probe.slug}.json`);
  if (!fs.existsSync(entryFile)) {
    problems.push(`${probe.slug}: entry file is missing`);
    continue;
  }
  if (!fs.existsSync(path.join(appRoot, REPO_DIRS[probe.slug] ?? probe.slug))) {
    skipped += 1;
    if (requireAll) {
      problems.push(`${probe.slug}: ../${REPO_DIRS[probe.slug] ?? probe.slug} was required but is not checked out`);
    } else {
      console.log(`SKIP ${probe.slug}: ../${REPO_DIRS[probe.slug] ?? probe.slug} is not checked out`);
    }
    continue;
  }
  const entry = JSON.parse(fs.readFileSync(entryFile, 'utf8'));
  absenceChecked += 1;
  for (const text of collectStrings(entry)) {
    if (!probe.context.test(text)) continue;
    const match = text.match(probe.pattern);
    if (match) {
      problems.push(
        `${probe.slug}: "${text.slice(0, 120)}" states "${match[0]}"; ${probe.reason}`,
      );
    }
  }
}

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
    if (requireAll) {
      problems.push(`${probe.slug}: ../${repoDir ?? probe.slug} was required but is not checked out`);
    } else {
      console.log(`SKIP ${probe.slug}: ../${repoDir ?? probe.slug} is not checked out`);
    }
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
    // A probe either defines derive() or names a shared derivation. Supporting
    // the key form keeps the theme logic in one place instead of copied per page.
    const actual = typeof derive === 'function' ? derive() : DERIVATIONS[derive]?.();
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

// Both loops finish before reporting, so one failing entry claim does not hide
// the wiki results behind an early exit.
/**
 * Apply the wiki probes. A page listed for a claim must exist; a claim that no
 * longer appears on any listed page is reported, because that means either the
 * probe is stale or the documentation dropped the fact.
 */
let wikiChecked = 0;
let wikiSkipped = 0;
for (const probe of WIKI_PROBES) {
  const repoDir = REPO_DIRS[probe.slug];
  if (!repoDir || !fs.existsSync(path.join(appRoot, repoDir))) {
    wikiSkipped += probe.claims.length;
    if (requireAll) {
      problems.push(`wiki ${probe.dir}: ../${repoDir ?? probe.slug} was required but is not checked out`);
    } else {
      console.log(`SKIP wiki ${probe.dir}: ../${repoDir ?? probe.slug} is not checked out`);
    }
    continue;
  }
  if (!fs.existsSync(path.join(wikisDir, probe.dir))) {
    wikiSkipped += probe.claims.length;
    if (requireAll) {
      problems.push(`wiki ${probe.dir}: wikis/${probe.dir} was required but is not fetched`);
    } else {
      console.log(`SKIP wiki ${probe.dir}: wikis/${probe.dir} is not fetched (run npm run build first)`);
    }
    continue;
  }
  for (const { pages, claim, derive } of probe.claims) {
    const actual = typeof derive === 'function' ? derive() : DERIVATIONS[derive]?.();
    if (actual === null || actual === undefined) {
      problems.push(`wiki ${probe.dir}: cannot derive "${claim}" from the app source`);
      continue;
    }
    const expected = Array.isArray(actual) ? actual : [actual];
    for (const page of pages) {
      const text = readWiki(probe.dir, page);
      if (text === null) {
        problems.push(`wiki ${probe.dir}: page ${page} is missing`);
        continue;
      }
      const matches = [...text.matchAll(new RegExp(claim.source, 'gi'))];
      if (matches.length === 0) {
        problems.push(`wiki ${probe.dir}/${page}: no claim matches ${claim}`);
        continue;
      }
      for (const match of matches) {
        const documented = match.slice(1).map(asNumber);
        wikiChecked++;
        const equal = expected.length === documented.length && expected.every((value, index) => value === documented[index]);
        if (!equal) {
          problems.push(`wiki ${probe.dir}/${page}: "${match[0]}" says ${documented.join(', ')}, the app has ${expected.join(', ')}`);
        } else if (verbose) {
          console.log(`OK wiki ${probe.dir}/${page}: ${expected.join(', ')} — ${match[0]}`);
        }
      }
    }
  }
}

/**
 * Apply the app README probes. An English README is the file that ships on
 * GitHub; the `-es` sibling is the translation and is not probed here.
 */
let readmeChecked = 0;
let readmeSkipped = 0;
for (const probe of README_PROBES) {
  const repoDir = REPO_DIRS[probe.slug];
  if (!repoDir || !fs.existsSync(path.join(appRoot, repoDir))) {
    readmeSkipped += probe.claims.length;
    if (requireAll) {
      problems.push(`README ${probe.slug}: ../${repoDir ?? probe.slug} was required but is not checked out`);
    } else {
      console.log(`SKIP README ${probe.slug}: ../${repoDir ?? probe.slug} is not checked out`);
    }
    continue;
  }
  for (const { file, claim, derive } of probe.claims) {
    const text = readSibling(repoDir, file);
    if (text === null) {
      problems.push(`README ${probe.slug}: ${file} is missing`);
      continue;
    }
    const deriveFn = DERIVATIONS[derive];
    if (!deriveFn) {
      problems.push(`README ${probe.slug}: unknown derivation ${derive}`);
      continue;
    }
    const actual = deriveFn();
    if (actual === null || actual === undefined) {
      problems.push(`README ${probe.slug}: cannot derive "${claim}" from the app source`);
      continue;
    }
    const expected = Array.isArray(actual) ? actual : [actual];
    const matches = [...text.matchAll(claim)];
    if (matches.length === 0) {
      problems.push(`README ${probe.slug}/${file}: no claim matches ${claim}`);
      continue;
    }
    for (const match of matches) {
      const documented = match.slice(1).map(asNumber);
      readmeChecked++;
      const equal = expected.length === documented.length && expected.every((value, index) => value === documented[index]);
      if (!equal) {
        problems.push(`README ${probe.slug}/${file}: "${match[0]}" says ${documented.join(', ')}, the app has ${expected.join(', ')}`);
      } else if (verbose) {
        console.log(`OK README ${probe.slug}: ${expected.join(', ')} — ${match[0]}`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(
    `Facts check FAILED (${checked + wikiChecked + readmeChecked} checked, ` +
    `${absenceChecked} absence rules, ${skipped + wikiSkipped + readmeSkipped} skipped):`,
  );
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('Update the entry, page or README, or the probe if the app truly changed.');
  process.exit(1);
}
console.log(
  `Facts verified: ${checked} entry claims, ${wikiChecked} wiki claims, ` +
  `${readmeChecked} README claims, ${absenceChecked} absence rules, ` +
  `${skipped + wikiSkipped + readmeSkipped} skipped (missing checkouts or wiki copies).`,
);
