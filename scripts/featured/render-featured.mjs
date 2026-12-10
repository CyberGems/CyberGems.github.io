import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const SCRIPT_DIR = import.meta.dirname;
const WEBSITE_ROOT = path.resolve(SCRIPT_DIR, '../..');
const TEMPLATE_PATH = path.join(SCRIPT_DIR, 'template.html');
const CONFIG_PATH = path.join(SCRIPT_DIR, 'featured.config.json');

const SUPPORTED_LANGS = ['en', 'es'];
const VALID_FORMATS = ['both', 'webp', 'png'];

function parseArgs(argv) {
  const opts = {
    apps: null,
    langs: ['en', 'es'],
    out: 'public/featured',
    blank: false,
    compare: false,
    exportScreen: null,
    overrideMain: null,
    overrideLight: null,
    overrideSecondary: null,
    overrideSecondaryLight: null,
    overridePreset: null,
    format: 'webp',
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--apps' && argv[i + 1]) {
      opts.apps = argv[++i]
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    } else if (arg === '--langs' && argv[i + 1]) {
      opts.langs = argv[++i]
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter((s) => SUPPORTED_LANGS.includes(s));
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (arg === '--blank') {
      opts.blank = true;
    } else if (arg === '--compare') {
      opts.compare = true;
    } else if (arg === '--export-screen' && argv[i + 1]) {
      opts.exportScreen = argv[++i];
    } else if (arg === '--override-main' && argv[i + 1]) {
      opts.overrideMain = argv[++i];
    } else if (arg === '--override-light' && argv[i + 1]) {
      opts.overrideLight = argv[++i];
    } else if (arg === '--override-secondary' && argv[i + 1]) {
      opts.overrideSecondary = argv[++i];
    } else if (arg === '--override-secondary-light' && argv[i + 1]) {
      opts.overrideSecondaryLight = argv[++i];
    } else if (arg === '--override-preset' && argv[i + 1]) {
      opts.overridePreset = argv[++i].trim().toLowerCase();
    } else if (arg === '--format' && argv[i + 1]) {
      const fmt = argv[++i].trim().toLowerCase();
      if (!VALID_FORMATS.includes(fmt)) {
        throw new Error(`Invalid --format "${fmt}". Supported: ${VALID_FORMATS.join(', ')}`);
      }
      opts.format = fmt;
    }
  }

  if (!opts.langs.length) {
    throw new Error(`Specify at least one valid language: ${SUPPORTED_LANGS.join(', ')}`);
  }
  return opts;
}

function toDataUri(relOrAbsPath) {
  if (!relOrAbsPath) return null;
  const fullPath = path.isAbsolute(relOrAbsPath)
    ? relOrAbsPath
    : path.resolve(WEBSITE_ROOT, relOrAbsPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing asset: ${fullPath}`);
  }
  const ext = path.extname(fullPath).toLowerCase();
  const mime = ext === '.webp'
    ? 'image/webp'
    : ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.svg'
        ? 'image/svg+xml'
        : 'image/png';
  const buf = fs.readFileSync(fullPath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function resolveSiblingLightSrc(srcPath) {
  const match = srcPath.match(/^(.*)(main)-([a-z]{2})(\.(?:webp|png))$/i);
  if (!match) return null;
  const candidateRel = `${match[1]}${match[2]}-light-${match[3]}${match[4]}`;
  const candidateAbs = path.isAbsolute(candidateRel)
    ? candidateRel
    : path.resolve(WEBSITE_ROOT, candidateRel);
  return fs.existsSync(candidateAbs) ? candidateRel : null;
}

function buildComparisonHtml(items) {
  const rows = items.map((item) => `
    <div class="row">
      <div class="card light">
        <div class="badge">${item.label} · Fondo claro (GitHub / Light #ffffff)</div>
        <img src="${item.dataUri}" alt="${item.label}" />
      </div>
      <div class="card dark">
        <div class="badge">${item.label} · Fondo oscuro (GitHub / Web #0d1117)</div>
        <img src="${item.dataUri}" alt="${item.label}" />
      </div>
    </div>
  `).join('');

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1680px;
      background: #e2e8f0;
      font-family: "Segoe UI", "Inter", system-ui, sans-serif;
      padding: 28px;
    }
    .grid {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .card {
      border-radius: 14px;
      padding: 18px 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid rgba(15, 23, 42, 0.12);
    }
    .card.light {
      background: #ffffff;
      color: #1e293b;
    }
    .card.dark {
      background: #0d1117;
      color: #e2e8f0;
      border-color: rgba(148, 163, 184, 0.22);
    }
    .badge {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      opacity: 0.85;
    }
    .card img {
      width: 100%;
      height: auto;
      display: block;
    }
  </style>
</head>
<body>
  <div class="grid">${rows}</div>
</body>
</html>`;
}

function buildSeamCloseupHtml(items) {
  const rows = items.map((item) => `
    <div class="row">
      <div class="card light">
        <div class="badge">${item.label} · Zoom unión pantalla/chasis (Fondo claro)</div>
        <div class="crop-wrap">
          <img src="${item.dataUri}" alt="${item.label}" />
        </div>
      </div>
      <div class="card dark">
        <div class="badge">${item.label} · Zoom unión pantalla/chasis (Fondo oscuro)</div>
        <div class="crop-wrap">
          <img src="${item.dataUri}" alt="${item.label}" />
        </div>
      </div>
    </div>
  `).join('');

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1680px;
      background: #e2e8f0;
      font-family: "Segoe UI", "Inter", system-ui, sans-serif;
      padding: 28px;
    }
    .grid {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .card {
      border-radius: 14px;
      padding: 18px 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      border: 1px solid rgba(15, 23, 42, 0.12);
    }
    .card.light {
      background: #ffffff;
      color: #1e293b;
    }
    .card.dark {
      background: #0d1117;
      color: #e2e8f0;
      border-color: rgba(148, 163, 184, 0.22);
    }
    .badge {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      opacity: 0.85;
    }
    .crop-wrap {
      width: 100%;
      height: 185px;
      overflow: hidden;
      position: relative;
      border-radius: 8px;
    }
    .crop-wrap img {
      position: absolute;
      left: 50%;
      bottom: -14px;
      width: 820px;
      height: auto;
      transform: translateX(-50%);
      display: block;
    }
  </style>
</head>
<body>
  <div class="grid">${rows}</div>
</body>
</html>`;
}

async function renderItem(page, outDir, outputName, payload, width, height, format) {
  await page.evaluate((cfg) => window.applyFeaturedConfig(cfg), payload);
  await page.waitForTimeout(150);

  const rawPng = await page.screenshot({
    omitBackground: true,
    type: 'png',
  });

  const stats = [];
  let pngPath = null;

  if (format === 'both' || format === 'png') {
    pngPath = path.join(outDir, `${outputName}.png`);
    await sharp(rawPng)
      .resize(width, height, { kernel: sharp.kernel.lanczos3 })
      .png({ compressionLevel: 9 })
      .toFile(pngPath);
    const meta = await sharp(pngPath).metadata();
    const bytes = fs.statSync(pngPath).size;
    stats.push(`png=${Math.round(bytes / 1024)}KB (${meta.width}x${meta.height} alpha=${meta.hasAlpha})`);
  }

  if (format === 'both' || format === 'webp') {
    const webpPath = path.join(outDir, `${outputName}.webp`);
    await sharp(rawPng)
      .resize(width, height, { kernel: sharp.kernel.lanczos3 })
      .webp({ quality: 92, effort: 6 })
      .toFile(webpPath);
    const bytes = fs.statSync(webpPath).size;
    stats.push(`webp=${Math.round(bytes / 1024)}KB`);
  }

  console.log(`${outputName}: ${stats.join(' ')}`);
  return { rawPng, pngPath };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const width = config.width || 1600;
  const height = config.height || 960;

  const allAppSlugs = Object.keys(config.apps || {});
  const targetApps = opts.apps && opts.apps.length
    ? opts.apps.filter((slug) => {
        if (!config.apps[slug]) {
          throw new Error(`Unknown app "${slug}" in featured.config.json. Available: ${allAppSlugs.join(', ')}`);
        }
        return true;
      })
    : allAppSlugs;

  const browser = await chromium.launch();
  const renderedForCompare = [];

  try {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.setContent(templateHtml, { waitUntil: 'load' });

    if (opts.exportScreen) {
      const exportPath = path.isAbsolute(opts.exportScreen)
        ? opts.exportScreen
        : path.resolve(WEBSITE_ROOT, opts.exportScreen);
      fs.mkdirSync(path.dirname(exportPath), { recursive: true });
      const activeSlug = opts.apps && opts.apps[0] ? opts.apps[0] : null;
      const activeIcon = activeSlug && config.apps[activeSlug]
        ? toDataUri(config.apps[activeSlug].appIcon)
        : null;
      await page.evaluate(
        (cfg) => window.applyFeaturedConfig(cfg),
        { preset: 'blank', clock: config.clock || '10:20', appIcon: activeIcon, slots: [] },
      );
      await page.waitForTimeout(150);
      const rawScreen = await page.locator('.screen').screenshot({ type: 'png' });
      await sharp(rawScreen)
        .resize(1520, 920, { kernel: sharp.kernel.lanczos3 })
        .png({ compressionLevel: 9 })
        .toFile(exportPath);
      const meta = await sharp(exportPath).metadata();
      console.log(`export-screen: ${exportPath} (${meta.width}x${meta.height})`);
      await context.close();
      return;
    }

    const outDir = path.isAbsolute(opts.out) ? opts.out : path.resolve(WEBSITE_ROOT, opts.out);
    fs.mkdirSync(outDir, { recursive: true });

    if (opts.blank) {
      const res = await renderItem(
        page,
        outDir,
        'template-blank',
        { preset: 'blank', clock: config.clock || '10:20', appIcon: null, slots: [] },
        width,
        height,
        opts.format,
      );
      renderedForCompare.push({
        label: 'Plantilla base (sin ventana)',
        dataUri: `data:image/png;base64,${res.rawPng.toString('base64')}`,
      });
    }

    for (const slug of targetApps) {
      const appCfg = config.apps[slug];
      const effectivePreset = opts.overridePreset || appCfg.preset;
      const baseSlots = opts.overridePreset === 'single'
        ? (appCfg.slots || []).filter((slot) => slot.role === 'main')
        : (appCfg.slots || []);
      for (const lang of opts.langs) {
        const outputName = `${slug}-${lang}`;
        const payload = {
          preset: effectivePreset,
          clock: appCfg.clock || config.clock || '10:20',
          appIcon: toDataUri(appCfg.appIcon),
          slots: baseSlots.map((slot) => {
            const isMainOverride = slot.role === 'main' && opts.overrideMain;
            const isSecondaryOverride = slot.role === 'secondary' && opts.overrideSecondary;
            const srcRel = isMainOverride
              ? opts.overrideMain.replaceAll('{lang}', lang)
              : isSecondaryOverride
                ? opts.overrideSecondary.replaceAll('{lang}', lang)
                : slot.src.replaceAll('{lang}', lang);

            let lightSrc = null;
            if (slot.split !== false && appCfg.split !== false) {
              if (slot.role === 'main' && opts.overrideLight) {
                lightSrc = toDataUri(opts.overrideLight.replaceAll('{lang}', lang));
              } else if (slot.role === 'secondary' && opts.overrideSecondaryLight) {
                if (opts.overrideSecondaryLight.toLowerCase() !== 'none') {
                  lightSrc = toDataUri(opts.overrideSecondaryLight.replaceAll('{lang}', lang));
                }
              } else if (slot.lightSrc) {
                lightSrc = toDataUri(slot.lightSrc.replaceAll('{lang}', lang));
              } else if (slot.role === 'main' && !isMainOverride) {
                const siblingRel = resolveSiblingLightSrc(srcRel);
                if (siblingRel) lightSrc = toDataUri(siblingRel);
              }
            }

            return {
              role: slot.role,
              alt: slot.alt || slug,
              src: toDataUri(srcRel),
              lightSrc,
            };
          }),
        };
        const res = await renderItem(page, outDir, outputName, payload, width, height, opts.format);
        renderedForCompare.push({
          label: `${slug} (${effectivePreset} · ${lang.toUpperCase()})`,
          dataUri: `data:image/png;base64,${res.rawPng.toString('base64')}`,
        });
      }
    }

    await context.close();

    if (opts.compare && renderedForCompare.length > 0) {
      const cmpItems = renderedForCompare.slice(0, 4);
      const cmpContext = await browser.newContext({
        viewport: { width: 1680, height: 1200 },
        deviceScaleFactor: 1,
      });
      const cmpPage = await cmpContext.newPage();

      await cmpPage.setContent(buildComparisonHtml(cmpItems), { waitUntil: 'load' });
      await cmpPage.evaluate(async () => {
        await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      });
      const cmpHeight = await cmpPage.evaluate(() => document.body.scrollHeight);
      await cmpPage.setViewportSize({ width: 1680, height: cmpHeight });
      await cmpPage.screenshot({ path: path.join(outDir, 'comparison-light-dark.png'), fullPage: true });
      console.log(`comparison-light-dark.png: 1680x${cmpHeight}`);

      const seamItems = renderedForCompare.slice(0, 2);
      await cmpPage.setContent(buildSeamCloseupHtml(seamItems), { waitUntil: 'load' });
      await cmpPage.evaluate(async () => {
        await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      });
      const seamHeight = await cmpPage.evaluate(() => document.body.scrollHeight);
      await cmpPage.setViewportSize({ width: 1680, height: seamHeight });
      await cmpPage.screenshot({ path: path.join(outDir, 'seam-closeup-light-dark.png'), fullPage: true });
      console.log(`seam-closeup-light-dark.png: 1680x${seamHeight}`);

      await cmpContext.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
