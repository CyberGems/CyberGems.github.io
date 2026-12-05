import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'src/data/suite-i18n.md');
const issuesSource = path.join(root, 'src/data/translation-review-issues.json');
const output = path.join(root, 'src/data/translation-status.json');

const lines = fs.readFileSync(source, 'utf8').split(/\r?\n/);
const reviewIssues = JSON.parse(fs.readFileSync(issuesSource, 'utf8'));
const apps = [];

for (const line of lines) {
  if (!/^\|\s*Cyber[A-Za-z]+\s*\|/.test(line)) continue;
  const columns = line.split('|').map((cell) => cell.trim());
  const name = columns[1];
  const languages = columns[3] ?? '';
  const notes = (columns[5] ?? '').toLowerCase();
  const count = /^\d+$/.test(languages) ? Number(languages) : 0;
  if (!name || !count) continue;

  const nativeReview = /native reviewer|native-speaker review|by native speakers/.test(notes)
    && /pending|no native|not yet|remain/.test(notes) ? 'pending' : 'unspecified';
  const visualReview = /visual review|visual qa/.test(notes) && /pending|remain|not yet/.test(notes)
    ? 'pending' : 'unspecified';

  const slug = name.toLowerCase();
  let published = false;
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/data/apps', `${slug}.json`), 'utf8'));
    published = manifest.published === true;
  } catch {
    published = false;
  }

  const issues = Object.entries(reviewIssues[name] ?? {}).map(([code, number]) => ({
    code,
    url: `https://github.com/CyberGems/${name}/issues/${number}`,
  }));

  apps.push({ name, slug, languages: count, published, nativeReview, visualReview, reviewIssues: issues });
}

if (apps.length === 0) {
  throw new Error('No app rows parsed from src/data/suite-i18n.md');
}

// The site may only expose editorially published apps. Drafts keep their
// contribution guide in their own repository and wiki, not on this page.
const publicApps = apps.filter((app) => app.published);
if (publicApps.length === 0) {
  throw new Error('No published apps parsed from src/data/suite-i18n.md');
}

fs.writeFileSync(output, `${JSON.stringify({ apps: publicApps }, null, 2)}\n`, 'utf8');
console.log(`Translation status: ${publicApps.length} public apps, ${publicApps.filter((a) => a.nativeReview === 'pending').length} native review pending`);
