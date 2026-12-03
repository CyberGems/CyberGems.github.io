import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const PORT = 4322;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function parseArgs(argv) {
  const opts = {
    out: 'test-results/shots',
    langs: ['en', 'es'],
    apps: null,
    allApps: false,
    fullPage: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (arg === '--langs' && argv[i + 1]) {
      opts.langs = argv[++i].split(',').map((s) => s.trim().toLowerCase()).filter((s) => s === 'en' || s === 'es');
    } else if (arg === '--apps' && argv[i + 1]) {
      opts.apps = argv[++i].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    } else if (arg === '--all-apps') {
      opts.allApps = true;
    } else if (arg === '--full-page') {
      opts.fullPage = true;
    }
  }
  if (!opts.langs.length) throw new Error('Specify at least one language (en or es).');
  return opts;
}

async function waitForServer(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server still booting.
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not respond at ${url} within ${timeoutMs}ms.`);
}

function stopPreview(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const suitePath = path.resolve(process.cwd(), 'dist', 'suite.json');
  if (!fs.existsSync(suitePath)) {
    throw new Error('dist/suite.json missing. Run `npm run build` before `npm run shots`.');
  }
  const suite = JSON.parse(fs.readFileSync(suitePath, 'utf8'));
  const published = (suite.apps || []).map((a) => a.slug);
  const targetApps = opts.allApps
    ? published
    : (opts.apps && opts.apps.length ? opts.apps.filter((s) => published.includes(s)) : published.slice(0, 2));

  const outDir = path.resolve(process.cwd(), opts.out);
  fs.mkdirSync(outDir, { recursive: true });

  const astroBin = path.resolve(process.cwd(), 'node_modules', '.bin', process.platform === 'win32' ? 'astro.cmd' : 'astro');
  const server = spawn(astroBin, ['preview', '--host', '127.0.0.1', '--port', String(PORT)], {
    cwd: process.cwd(),
    stdio: 'ignore',
    shell: process.platform === 'win32',
  });

  let browser;
  const manifest = [];
  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch();

    const viewports = [
      { name: 'desktop', width: 1440, height: 900, isMobile: false },
      { name: 'mobile', width: 390, height: 844, isMobile: true },
    ];

    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile });
      const page = await context.newPage();

      for (const lang of opts.langs) {
        const prefix = lang === 'en' ? '' : '/es';
        const routes = [
          [`${prefix}/`, `home-${lang}-${vp.name}.png`, 'home', null],
          [`${prefix}/download/`, `download-${lang}-${vp.name}.png`, 'download', null],
          ...targetApps.map((slug) => [`${prefix}/apps/${slug}/`, `app-${slug}-${lang}-${vp.name}.png`, 'app', slug]),
        ];

        for (const [route, filename, kind, slug] of routes) {
          await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
          const target = path.join(outDir, filename);
          await page.screenshot({ path: target, fullPage: opts.fullPage });
          const bytes = fs.statSync(target).size;
          manifest.push({ file: filename, bytes, route, lang, viewport: vp.name, kind, slug });
          console.log(`shot: ${filename} (${Math.round(bytes / 1024)} KB)`);
        }
      }

      await context.close();
    }

    fs.writeFileSync(
      path.join(outDir, 'manifest.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), count: manifest.length, items: manifest }, null, 2),
    );
    console.log(`Captured ${manifest.length} website screenshot(s) -> ${outDir}`);
  } finally {
    if (browser) await browser.close();
    stopPreview(server);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
