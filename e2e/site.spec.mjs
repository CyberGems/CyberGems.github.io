import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const suitePath = path.resolve(import.meta.dirname, '..', 'dist', 'suite.json');
const suite = JSON.parse(fs.readFileSync(suitePath, 'utf8'));
const publishedApps = suite.apps || [];
const blogSlugs = fs.readdirSync(path.resolve(import.meta.dirname, '..', 'src', 'content', 'blog', 'en'))
  .filter((file) => file.endsWith('.md'))
  .map((file) => file.replace(/\.md$/, ''))
  .sort();
const firstBlogApp = (() => {
  const frontmatter = fs.readFileSync(
    path.resolve(import.meta.dirname, '..', 'src', 'content', 'blog', 'en', `${blogSlugs[0]}.md`),
    'utf8',
  );
  const match = frontmatter.match(/^app:\s*['"]?([a-z0-9-]+)['"]?$/m);
  return match ? match[1] : null;
})();

const CORE_ROUTES = [
  ['/', 'en'],
  ['/es/', 'es'],
  ['/download/', 'en'],
  ['/es/download/', 'es'],
  ['/docs/', 'en'],
  ['/es/docs/', 'es'],
  ['/changelog/', 'en'],
  ['/es/changelog/', 'es'],
  ['/blog/', 'en'],
  ['/es/blog/', 'es'],
  ['/about/', 'en'],
  ['/es/about/', 'es'],
  ['/faq/', 'en'],
  ['/es/faq/', 'es'],
  ['/translations/', 'en'],
  ['/es/translations/', 'es'],
  ['/contact/', 'en'],
  ['/es/contact/', 'es'],
  ['/donate/', 'en'],
  ['/es/donate/', 'es'],
];

function attachMonitors(page, baseOrigin) {
  const pageErrors = [];
  const sameOriginFailures = [];

  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('response', (response) => {
    const url = response.url();
    if (url.startsWith(baseOrigin) && response.status() >= 400) {
      sameOriginFailures.push(`${response.status()} ${url}`);
    }
  });

  return { pageErrors, sameOriginFailures };
}

async function assertCleanPage(page, expectedLang) {
  await expect(page.locator('html')).toHaveAttribute('lang', expectedLang);
  const title = await page.title();
  expect(title.trim().length).toBeGreaterThan(0);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    overflow.scrollWidth,
    `Horizontal overflow on ${page.url()}: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}`
  ).toBeLessThanOrEqual(overflow.innerWidth + 1);

  const brokenImages = await page.evaluate(() => {
    const broken = [];
    for (const img of document.querySelectorAll('img')) {
      const style = window.getComputedStyle(img);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && img.getClientRects().length > 0;
      if (visible && img.complete && img.naturalWidth === 0) {
        broken.push(img.getAttribute('src') || img.alt || '(unknown img)');
      }
    }
    return broken;
  });
  expect(brokenImages).toEqual([]);
}

test('core EN and ES routes load cleanly with canonical, hreflang and no horizontal overflow', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);

  for (const [route, lang] of CORE_ROUTES) {
    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.status(), `Unexpected status for ${route}`).toBe(200);
    await assertCleanPage(page, lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);
    const enPath = route.startsWith('/es/') ? route.replace(/^\/es/, '') : route;
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]'))
      .toHaveAttribute('href', `https://cybergems.org${enPath}`);
    await expect(page.locator('link[rel="preconnect"][href="https://api.github.com"]')).toHaveCount(0);
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('language switcher preserves EN <-> ES round-trip on home and app pages', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);

  await page.goto('/', { waitUntil: 'load' });
  await page.locator('header a[lang="es"]').click();
  await expect(page).toHaveURL(/\/es\/$/);
  await assertCleanPage(page, 'es');

  await page.locator('header a[lang="en"]').click();
  await expect(page).toHaveURL(/\/$/);
  await assertCleanPage(page, 'en');

  expect(publishedApps.length).toBeGreaterThan(0);
  const firstSlug = publishedApps[0].slug;
  await page.goto(`/apps/${firstSlug}/`, { waitUntil: 'load' });
  await page.locator('header a[lang="es"]').click();
  await expect(page).toHaveURL(new RegExp(`/es/apps/${firstSlug}/?$`));
  await assertCleanPage(page, 'es');

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('blog pilot renders bilingual article metadata, schema, CTAs and language round-trips', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  expect(blogSlugs.length).toBeGreaterThanOrEqual(8);

  for (const [route, lang] of [['/blog/', 'en'], ['/es/blog/', 'es']]) {
    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.status()).toBe(200);
    await assertCleanPage(page, lang);
    await expect(page.locator('main article')).toHaveCount(blogSlugs.length);
    await expect(page.locator('[data-blog-card-image]')).toHaveCount(blogSlugs.length);
    const titleStyle = await page.locator('main header h1').evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        color: style.color,
        textShadow: style.textShadow,
        fontSize: Number.parseFloat(style.fontSize),
        lineHeight: Number.parseFloat(style.lineHeight),
        paddingBottom: Number.parseFloat(style.paddingBottom),
      };
    });
    expect(titleStyle.color).not.toBe('rgba(0, 0, 0, 0)');
    expect(titleStyle.textShadow).toBe('none');
    expect(titleStyle.lineHeight).toBeGreaterThan(titleStyle.fontSize);
    expect(titleStyle.paddingBottom).toBeGreaterThan(0);
    const subtitle = page.locator('main header p');
    await expect(subtitle).toContainText(lang === 'en' ? 'CyberGems apps' : 'aplicaciones CyberGems');
    await expect(subtitle).not.toContainText('CyberPaste');
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes.flatMap((node) => {
        const parsed = JSON.parse(node.textContent || '{}');
        return Array.isArray(parsed) ? parsed : [parsed];
      })
    );
    expect(schemas.some((item) => item['@type'] === 'Blog' && item.blogPost.length === blogSlugs.length)).toBe(true);
  }

  const slug = blogSlugs[0];
  await page.goto(`/blog/${slug}/`, { waitUntil: 'load' });
  await assertCleanPage(page, 'en');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(1);
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('[data-blog-featured]')).toBeVisible();
  await expect(page.locator('[data-blog-featured]')).toHaveAttribute('alt', /.+/);
  expect(firstBlogApp).toMatch(/^[a-z0-9-]+$/);
  await expect(page.locator(`main a[href="/apps/${firstBlogApp}/"]`).first()).toBeVisible();
  await expect(page.locator('main a[href="/download/"]').first()).toBeVisible();
  const articleSchemas = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const parsed = JSON.parse(node.textContent || '{}');
      return Array.isArray(parsed) ? parsed : [parsed];
    })
  );
  const article = articleSchemas.find((item) => item['@type'] === 'BlogPosting');
  expect(article?.inLanguage).toBe('en');
  expect(article?.mainEntityOfPage?.['@id']).toBe(`https://cybergems.org/blog/${slug}/`);

  await page.locator('header a[lang="es"]').click();
  await expect(page).toHaveURL(new RegExp(`/es/blog/${slug}/?$`));
  await assertCleanPage(page, 'es');
  await expect(page.locator(`main a[href="/es/apps/${firstBlogApp}/"]`).first()).toBeVisible();
  await expect(page.locator('main a[href="/es/download/"]').first()).toBeVisible();

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('FAQ permissions, About identity note and privacy date are accurate', async ({ page }) => {
  const text = async () => (await page.locator('body').textContent()) || '';

  await page.goto('/faq', { waitUntil: 'load' });
  expect(await text()).toContain('CyberWall needs administrator rights');
  expect(await text()).not.toContain('Most apps run on .NET');
  await page.goto('/es/faq', { waitUntil: 'load' });
  expect(await text()).toContain('CyberWall necesita permisos de administrador');

  await page.goto('/about', { waitUntil: 'load' });
  expect(await text()).toContain('From my desktop to yours');
  expect(await text()).toContain('Personal identity stays private by choice. The software is the credential');
  expect(await text()).not.toContain('Everything verifiable');
  expect(await text()).toContain('10 free Windows apps in the suite');
  expect(await text()).not.toContain('A growing suite of Windows apps');
  await page.goto('/es/about', { waitUntil: 'load' });
  expect(await text()).toContain('De mi escritorio al tuyo');
  expect(await text()).toContain('La identidad personal se mantiene en privado por decisión. Mi software es la credencial');
  expect(await text()).toContain('10 aplicaciones gratuitas para Windows en la suite');

  await page.goto('/privacy', { waitUntil: 'load' });
  expect(await text()).toContain('Last updated: December 2026');
  await page.goto('/es/privacy', { waitUntil: 'load' });
  expect(await text()).toContain('Última actualización: diciembre de 2026');
});

test('signing guidance matches the current unsigned state in both locales', async ({ page }) => {
  const enRoutes = [
    ['/faq', 'not signed yet'],
    ['/download', 'are not signed yet'],
    ['/privacy', 'No CyberGems app currently qualifies'],
    ['/apps/cyberwall/', 'not signed yet'],
  ];
  for (const [route, expected] of enRoutes) {
    await page.goto(route, { waitUntil: 'load' });
    const body = (await page.locator('body').textContent()) || '';
    expect(body, `${route} still mentions SignPath`).not.toContain('SignPath');
    expect(body, `${route} should state the apps are unsigned`).toContain(expected);
  }

  const esRoutes = [
    ['/es/faq', 'aún no están firmadas'],
    ['/es/download', 'aún no están firmados'],
    ['/es/privacy', 'Ninguna aplicación de CyberGems cumple todavía'],
    ['/es/apps/cyberwall/', 'no están firmados'],
  ];
  for (const [route, expected] of esRoutes) {
    await page.goto(route, { waitUntil: 'load' });
    const body = (await page.locator('body').textContent()) || '';
    expect(body, `${route} still mentions SignPath`).not.toContain('SignPath');
    expect(body, `${route} should state the apps are unsigned`).toContain(expected);
  }
});

test('guide search filters articles and highlights the original spelling', async ({ page }) => {
  await page.goto('/es/docs/');
  const filter = page.getByRole('combobox', { name: 'Filtrar por aplicación' });
  const input = page.locator('[data-docs-search] input');
  const links = page.locator('#guide-results a');
  await filter.selectOption('CyberSnap');
  await expect(links).toHaveCount(6);
  await page.getByRole('button', { name: 'Mostrar más resultados' }).click();
  await expect(links).toHaveCount(12);
  await expect(page.locator('#guide-results a:not([href*="/cybersnap/"])')).toHaveCount(0);
  await input.fill('AREA');
  await expect(links.locator('strong mark').first()).toHaveText(/área/i);
  await input.fill('lupa de captura');
  await expect(links.locator('span mark').filter({ hasText: /^lupa$/i }).first()).toBeVisible();
  await input.fill('cyberwall');
  await expect(links).toHaveCount(0);
  await filter.selectOption('');
  await expect(links.first().locator('mark').first()).toHaveText(/CyberWall/i);
  await input.clear();
  await expect(links).toHaveCount(0);
});

test('reading progress tracks the current section when scrolling in either direction', async ({ page }) => {
  await page.goto('/es/docs/cybersnap/Capture/');
  const bar = page.getByRole('progressbar', { name: 'Progreso de lectura' });
  const contents = page.locator('[data-contents]');
  const summary = contents.locator('summary');
  const current = contents.locator('[aria-current="location"]');
  await expect(bar).toHaveJSProperty('value', 0);
  await page.locator('#herramientas-de-precisión').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(summary).toBeInViewport();
  await expect(summary).toContainText('Herramientas de precisión');
  await expect.poll(() => bar.evaluate(el => el.value)).toBeGreaterThan(0);
  await summary.click();
  await expect(current).toHaveText('Herramientas de precisión');
  await expect(current).toBeInViewport();
  await contents.getByText('Modos de captura', { exact: true }).click();
  await expect(summary).toContainText('Modos de captura');
  await expect(contents).not.toHaveAttribute('open');
  const lastRow = page.locator('.docs-article tr').last();
  await lastRow.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(lastRow).toBeInViewport({ ratio: 0.95 });
  await expect(bar).toHaveJSProperty('value', 100);
  await expect(summary).toContainText('Configuración de captura');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(bar).toHaveJSProperty('value', 0);
  await expect(current).toHaveCount(0);
});

test('guide search finds translated sections and shares their equivalent anchors', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/es/docs/');
  const input = page.locator('[data-docs-search] input');
  const links = page.locator('#guide-results a');
  await input.fill('no-existe-xyzzy');
  await expect(page.locator('[data-docs-search] [role=status]')).toContainText('Sin resultados');
  await input.fill('cybersnap captura de area');
  await expect(links.first()).toContainText('Captura de área');
  await links.first().click();
  const es = '/es/docs/cybersnap/Capture/#captura-de-%C3%A1rea';
  await expect(page).toHaveURL(es);
  const action = page.locator('#captura-de-área [data-copy-section]');
  await expect(action).toBeInViewport();
  await action.click();
  await expect(page.locator('#section-feedback')).toHaveText('Enlace copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  await page.locator('[data-guide-language] a[lang=en]').click();
  await expect(page.locator('#area-capture')).toBeInViewport();
  await expect(page).toHaveURL(/\/docs\/cybersnap\/Capture\/#area-capture$/);
  await input.fill('Active Window Capture');
  await links.first().click();
  await expect(page.locator('#active-window-capture')).toBeInViewport();
  await expect(input).toHaveValue('');
  await input.fill('Area Capture');
  await links.first().click();
  await expect(page.locator('#area-capture')).toBeInViewport();
  await page.locator('header:not(.guide-header) a[lang=es]').click();
  await expect(page).toHaveURL(es);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await action.click();
  await expect(page.locator('#section-feedback code')).toHaveText(page.url());
  await page.locator('#section-feedback button').click();
  await input.fill('cyberwall');
  await expect(links.first()).toContainText('CyberWall');
});

test('wiki and site language controls switch the same guide including legacy Spanish URLs', async ({ page }) => {
  await page.goto('/docs/cybersnap/Home-es/');
  const article = page.locator('[data-docs-article]');
  const languages = article.locator('[data-guide-language]');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(article.locator('h1')).toContainText('Bienvenido');
  await expect(article).not.toContainText('This guide is available in Spanish');
  await expect(languages.locator('[aria-current="page"]')).toHaveText('Español');
  await languages.getByText('English').click();
  await expect(page).toHaveURL(/\/docs\/cybersnap\/$/);
  await expect(article.locator('.docs-article')).toHaveAttribute('lang', 'en');
  await languages.getByText('Español').click();
  await expect(page).toHaveURL(/\/es\/docs\/cybersnap\/$/);
  await expect(article.locator('.docs-article')).toHaveAttribute('lang', 'es');

  await page.goto('/es/docs/cybersnap/Capture/');
  await expect(article.locator('h1')).toHaveText('Captura');
  await article.locator('[data-contents] summary').click();
  const section = article.locator('[data-contents] a').first();
  const hash = await section.getAttribute('href');
  await section.click();
  await expect(page.locator(hash)).toBeInViewport();
  await page.locator('header:not(.guide-header) a[lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(languages.locator('[aria-current="page"]')).toHaveText('English');
  await expect(article.locator('h1')).toHaveText('Capture');
  await page.locator('main a[rel="next"]').click();
  await page.locator('main a[rel="prev"]').click();
  await expect(article.locator('h1')).toHaveText('Capture');
});

test('installation FAQ shortcuts open their answers from downloads and app pages', async ({ page }) => {
  for (const prefix of ['', '/es']) {
    for (const path of ['/download/', '/apps/cybersnap/']) {
      await page.goto(prefix + path);
      const links = page.locator('main nav a[href*="/faq/#faq-"]');
      await expect(links).toHaveCount(3);
      const id = path === '/download/' ? 'installer-or-portable' : 'unknown-publisher';
      await links.and(page.locator('[href$="#faq-' + id + '"]')).click();
      await expect(page.locator('#faq-' + id + ' p').first()).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', prefix ? 'es' : 'en');
    }
  }
});

test('FAQ links open the right answer and preserve the question across languages', async ({ page, baseURL }) => {
  await page.goto('/es/faq/?ref=test');
  const question = page.locator('#faq-installer-or-portable');
  await question.locator('summary').click();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async url => { window.questionUrl = url; } },
    });
  });
  await question.locator('[data-copy-question]').click();
  const url = await page.evaluate(() => window.questionUrl);
  expect(url).toBe(new URL('/es/faq/#faq-installer-or-portable', baseURL).href);
  await page.goto(url);
  await expect(question.locator('p').first()).toBeVisible();
  await page.locator('header a[lang="en"]').click();
  await expect(question.locator('p').first()).toBeVisible();
  await page.goto('/faq/#faq-updates');
  const updates = page.locator('#faq-updates');
  await expect(updates.locator('p').first()).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  await updates.locator('[data-copy-question]').click();
  await expect(updates.locator('code')).toHaveText(new URL('/faq/#faq-updates', baseURL).href);
});

test('404 pages omit canonical and use the locale of the missing URL', async ({ page, baseURL }) => {
  await page.goto('/404.html', { waitUntil: 'load' });
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-404-locale="en"] h1')).toBeVisible();
  await expect(page.locator('[data-404-locale="es"] h1')).toBeHidden();
  await expect(page.locator('header a[lang="en"]')).toHaveAttribute('href', '/');
  await expect(page.locator('header a[lang="es"]')).toHaveAttribute('href', '/es/');

  const html = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'dist', '404.html'), 'utf8');
  await page.route('**/es/nope', (route) => route.fulfill({ status: 404, contentType: 'text/html', body: html }));
  await page.goto('/es/nope', { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect(await page.title()).toContain('Página no encontrada');
  expect(await page.locator('meta[property="og:url"]').getAttribute('content')).toBe(`${baseURL}/es/nope`);
  await expect(page.locator('[data-404-locale="es"] h1')).toBeVisible();
  await expect(page.locator('[data-404-locale="en"] h1')).toBeHidden();
  await expect(page.locator('header a[lang="en"]')).toHaveAttribute('href', '/');
  await expect(page.locator('header a[lang="es"]')).toHaveAttribute('href', '/es/');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);

  await page.goto('/es/404/', { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('header a[lang="en"]')).toHaveAttribute('href', '/');
  await expect(page.locator('header a[lang="es"]')).toHaveAttribute('href', '/es/');
});

test('desktop header keeps logo and navigation apart from 1024 to 1440', async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop header check runs on desktop');
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);

  for (const width of [1024, 1180, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/es/']) {
      await page.goto(route, { waitUntil: 'load' });
      await expect(page.locator('[data-mobile-menu-toggle]')).toBeHidden();
      await expect(page.locator('[data-apps-toggle]')).toBeVisible();
      await expect(page.locator('[data-more-toggle]')).toBeVisible();
      await expect(page.locator('header a[lang="en"]')).toBeVisible();
      await expect(page.locator('header a[lang="es"]')).toBeVisible();

      const metrics = await page.evaluate(() => {
        const nav = document.querySelector('header nav');
        const logo = nav?.querySelector('a[aria-label="CyberGems"]');
        const right = logo?.nextElementSibling;
        const corner = document.querySelector('.github-corner');
        if (!nav || !logo || !right || !corner) return null;
        const items = Array.from(right.children).filter((el) => {
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && el.getClientRects().length > 0;
        });
        const first = items[0]?.getBoundingClientRect();
        const last = items[items.length - 1]?.getBoundingClientRect();
        return {
          itemCount: items.length,
          gap: first ? first.left - logo.getBoundingClientRect().right : null,
          rightEdge: last ? last.right : null,
          navRight: nav.getBoundingClientRect().right,
          cornerLeft: corner.getBoundingClientRect().left,
        };
      });

      expect(metrics, `Header metrics missing at ${width}px on ${route}`).not.toBeNull();
      expect(metrics.itemCount, `Desktop navigation is not visible at ${width}px on ${route}`).toBeGreaterThan(3);
      expect(metrics.gap, `Logo overlaps navigation at ${width}px on ${route}`).toBeGreaterThanOrEqual(8);
      expect(metrics.rightEdge, `Header items leave the nav at ${width}px on ${route}`).toBeLessThanOrEqual(metrics.navRight);
      expect(metrics.rightEdge, `Header items overlap the GitHub corner at ${width}px on ${route}`).toBeLessThanOrEqual(metrics.cornerLeft);
    }
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('navigation landmark labels are localized on Spanish pages', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/es/', { waitUntil: 'load' });
  await expect(page.locator('[data-orbit-status]')).toHaveText('Órbita pausada');
  for (const label of ['Principal', 'Explorar', 'Recursos', 'Proyecto']) {
    await expect(page.locator(`nav[aria-label="${label}"]`)).toHaveCount(1);
  }
  for (const label of ['Primary', 'Explore', 'Resources', 'Project']) {
    await expect(page.locator(`nav[aria-label="${label}"]`)).toHaveCount(0);
  }

  await page.goto('/', { waitUntil: 'load' });
  for (const label of ['Primary', 'Explore', 'Resources', 'Project']) {
    await expect(page.locator(`nav[aria-label="${label}"]`)).toHaveCount(1);
  }

  await page.goto('/es/apps/cyberclock/', { waitUntil: 'load' });
  await expect(page.locator('nav[aria-label="Ruta de navegación"]')).toHaveCount(1);
  await expect(page.locator('nav[aria-label="Breadcrumb"]')).toHaveCount(0);

  await page.goto('/es/donate/', { waitUntil: 'load' });
  for (const label of ['Donate via PayPal', 'Support on Ko-fi', 'Buy me a coffee']) {
    await expect(page.locator(`[aria-label="${label}"]`)).toHaveCount(0);
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('navigation menus expose all published apps in desktop and mobile layouts', async ({ page, baseURL }, testInfo) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/', { waitUntil: 'load' });

  if (testInfo.project.name === 'desktop') {
    const toggle = page.locator('[data-apps-toggle]');
    const panel = page.locator('#desktop-apps-menu');
    await toggle.click();
    await expect(panel).toBeVisible();
    for (const app of publishedApps) {
      await expect(panel.locator(`a[data-apps-menu-card][href="/apps/${app.slug}"]`)).toBeVisible();
      await expect(panel.locator(`a[data-apps-menu-learn][href="/apps/${app.slug}"]`)).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();

    const moreToggle = page.locator('[data-more-toggle]');
    const morePanel = page.locator('#desktop-more-menu');
    await moreToggle.click();
    await expect(morePanel).toBeVisible();
    for (const href of ['/blog', '/about', '/translations', '/faq', '/contact']) {
      await expect(morePanel.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(morePanel).toBeHidden();
  } else {
    const menuToggle = page.locator('[data-mobile-menu-toggle]');
    const mobileMenu = page.locator('#mobile-menu');
    await menuToggle.click();
    await expect(mobileMenu).toBeVisible();
    await expect(mobileMenu.locator('a[href="/blog"]')).toBeVisible();

    await page.locator('[data-mobile-apps-toggle]').click();
    const appsList = page.locator('#mobile-apps-list');
    await expect(appsList).toBeVisible();
    for (const app of publishedApps) {
      await expect(appsList.locator(`a[href="/apps/${app.slug}"]`)).toBeVisible();
    }

    await page.keyboard.press('Escape');
    await expect(appsList).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(mobileMenu).toBeHidden();
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('planet app links are exposed to assistive technology and stay focusable', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/', { waitUntil: 'load' });

  const stage = page.locator('.hero-stage-container');
  await expect(stage).not.toHaveAttribute('aria-hidden', 'true');

  const links = stage.locator('.hero-node-link');
  await expect(links).toHaveCount(publishedApps.length);
  const hiddenLinks = await links.evaluateAll((nodes) =>
    nodes.filter((node) => node.closest('[aria-hidden="true"]')).length
  );
  expect(hiddenLinks).toBe(0);

  const decorative = stage.locator('.horizon-crest-glow, .horizon-inner-aurora, .horizon-rim-sweep');
  await expect(decorative).toHaveCount(4);
  for (const node of await decorative.all()) {
    await expect(node).toHaveAttribute('aria-hidden', 'true');
  }

  await links.first().focus();
  await expect(links.first()).toBeFocused();

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('planet orbit pauses on node hover and keyboard focus without changing mouse behavior', async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Mouse and focus pause check runs on desktop');
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/', { waitUntil: 'load' });
  const track = page.locator('.hero-orbit-track');
  const status = page.locator('[data-orbit-status]');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await expect(status).toBeHidden();

  const body = page.locator('.hero-node-body').first();
  await body.dispatchEvent('mouseenter');
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await expect(status).toBeHidden();
  await body.dispatchEvent('mouseleave');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await expect(status).toBeHidden();

  await page.locator('.hero-node-link').first().focus();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await expect(status).toBeVisible();
  await page.evaluate(() => (document.activeElement instanceof HTMLElement) && document.activeElement.blur());
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await expect(status).toBeHidden();

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('touching the planet pauses the orbit and resumes after a short hold', async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Touch pause check runs on mobile');
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/', { waitUntil: 'load' });
  const track = page.locator('.hero-orbit-track');
  const status = page.locator('[data-orbit-status]');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await expect(status).toBeHidden();

  const link = page.locator('.hero-node-link').first();
  await link.dispatchEvent('pointerdown', { pointerType: 'touch' });
  await link.dispatchEvent('pointerup', { pointerType: 'touch' });
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await expect(status).toHaveText('Orbit paused');
  await expect(track).toHaveCSS('animation-play-state', 'running', { timeout: 8000 });
  await expect(status).toBeHidden();

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('no rendered focusable control is hidden or unnamed on any page type', async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Accessibility tree check runs once on desktop');
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  expect(publishedApps.length).toBeGreaterThan(0);
  const firstSlug = publishedApps[0].slug;
  const routes = [
    ...CORE_ROUTES.map(([route]) => route),
    ...publishedApps.flatMap((app) => [`/apps/${app.slug}/`, `/es/apps/${app.slug}/`]),
    '/docs/', '/es/docs/',
    `/docs/${firstSlug}/`, `/es/docs/${firstSlug}/`,
    '/blog/', '/es/blog/',
    `/blog/${blogSlugs[0]}/`, `/es/blog/${blogSlugs[0]}/`,
  ];

  for (const route of routes) {
    await page.goto(route, { waitUntil: 'load' });
    const { hidden, unnamed, dangling } = await page.evaluate(() => {
      const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const hidden = [];
      const unnamed = [];
      const dangling = [];
      const accessibleName = (node) => {
        const label = node.getAttribute('aria-label')?.trim();
        if (label) return label;
        const labelledBy = node.getAttribute('aria-labelledby');
        if (labelledBy) {
          const text = labelledBy.split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent?.trim() || '')
            .join(' ')
            .trim();
          if (text) return text;
        }
        const text = node.textContent?.replace(/\s+/g, ' ').trim();
        if (text) return text;
        return node.querySelector('img[alt]:not([alt=""])')?.getAttribute('alt') || '';
      };
      for (const node of document.querySelectorAll(focusable)) {
        const style = window.getComputedStyle(node);
        const rendered = style.display !== 'none' && style.visibility !== 'hidden' && node.getClientRects().length > 0;
        if (!rendered) continue;
        const id = `${node.tagName.toLowerCase()}:${accessibleName(node).slice(0, 40) || '(empty)'}`;
        if (node.closest('[aria-hidden="true"]')) hidden.push(id);
        if (!accessibleName(node) && !node.getAttribute('title')) unnamed.push(id);
      }
      for (const node of document.querySelectorAll('[aria-labelledby]')) {
        const style = window.getComputedStyle(node);
        const rendered = style.display !== 'none' && style.visibility !== 'hidden' && node.getClientRects().length > 0;
        if (!rendered) continue;
        for (const id of (node.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)) {
          if (!document.getElementById(id)) dangling.push(`${node.tagName.toLowerCase()}:${id}`);
        }
      }
      return { hidden, unnamed, dangling };
    });
    expect(hidden, `Focusable content inside aria-hidden on ${route}`).toEqual([]);
    expect(unnamed, `Control without accessible name on ${route}`).toEqual([]);
    expect(dangling, `aria-labelledby pointing to a missing id on ${route}`).toEqual([]);
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('every published app page renders cleanly in EN and ES', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  expect(publishedApps.length).toBeGreaterThan(0);

  for (const app of publishedApps) {
    for (const [route, lang] of [[`/apps/${app.slug}/`, 'en'], [`/es/apps/${app.slug}/`, 'es']]) {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `Unexpected status for ${route}`).toBe(200);
      await expect(page.locator('main h1').first()).toBeVisible();
      await assertCleanPage(page, lang);
      const overview = page.locator('.app-overview');
      const updates = overview.getByRole('link', { name: lang === 'en' ? 'View updates' : 'Ver novedades', exact: true });
      await expect(updates).toHaveAttribute('href', (lang === 'en' ? '/' : '/es/') + 'changelog/#' + app.slug);
      await expect(overview.locator('header [data-download-modal-open]')).toBeVisible();
      const entry = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../src/data/apps', app.slug + '.json'), 'utf8'));
      const capture = entry.screenshot?.[lang];
      if (capture) {
        const src = capture.startsWith('/') ? capture : '/screenshots/' + app.slug + '/' + capture;
        await expect(overview.locator('[data-shot-open] img').first()).toHaveAttribute('src', src);
      }
      const comparison = page.locator('[data-launcher-comparison]');
      if (['cyberlauncher', 'cybertray'].includes(app.slug)) {
        const other = app.slug === 'cyberlauncher' ? 'cybertray' : 'cyberlauncher';
        await expect(comparison.locator('a')).toHaveAttribute('href', (lang === 'es' ? '/es' : '') + '/apps/' + other + '/');
        await expect(comparison).toContainText(lang === 'es' ? 'bandeja del sistema' : 'tray icon');
        await expect(comparison).toContainText('PowerShell');
      } else {
        await expect(comparison).toHaveCount(0);
      }
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]'))
        .toHaveAttribute('href', `https://cybergems.org/apps/${app.slug}/`);
    }
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('related apps stay in the same catalog group', async ({ page }) => {
  for (const app of publishedApps) {
    await page.goto(`/apps/${app.slug}/`, { waitUntil: 'load' });
    const section = page.locator('[data-related-section]');
    const group = await section.getAttribute('data-related-group');
    expect(group, `Missing related group for ${app.slug}`).toBeTruthy();

    const cards = section.locator('[data-related-group]');
    const count = await cards.count();
    expect(count, `No related apps for ${app.slug}`).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(3);

    for (let index = 0; index < count; index += 1) {
      const card = cards.nth(index);
      await expect(card).toHaveAttribute('data-related-group', group);
      const href = await card.getAttribute('href');
      expect(href, `Related card points to current app on ${app.slug}`).not.toContain(`/apps/${app.slug}`);
    }
  }
});

test('gallery leads with dark views, closes with light and gray twins, and filters by theme', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);

  // CyberLauncher publishes dark, gray and light captures.
  await page.goto('/apps/cyberlauncher/', { waitUntil: 'load' });
  const gallery = page.locator('[data-shot-gallery]');
  await expect(gallery).toBeVisible();

  const themes = await gallery.locator('[data-shot-slide]').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-shot-theme'))
  );
  expect(themes.length).toBeGreaterThan(3);
  const firstNonDark = themes.findIndex((theme) => theme !== 'dark');
  expect(firstNonDark).toBeGreaterThan(0);
  expect(themes.slice(firstNonDark).every((theme) => theme === 'light' || theme === 'gray')).toBe(true);

  const filters = gallery.locator('[data-shot-filter]');
  await expect(filters).toHaveText(['All', 'Dark', 'Gray', 'Light']);

  // Filtering to Light keeps only light slides visible and counts them.
  const lightCount = themes.filter((theme) => theme === 'light').length;
  await gallery.locator('[data-shot-filter="light"]').click();
  await expect(gallery.locator('[data-shot-filter="light"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(gallery.locator('[data-shot-slide]:not(.hidden)')).toHaveCount(1);
  await expect(gallery.locator('[data-shot-slide]:not(.hidden)')).toHaveAttribute('data-shot-theme', 'light');
  await expect(gallery.locator('[data-shot-counter]')).toHaveText(`1 / ${lightCount}`);
  await expect(gallery.locator('[data-shot-thumb]:not(.hidden)')).toHaveCount(lightCount);

  // Next stays inside the filtered set instead of falling back to dark slides.
  await gallery.locator('[data-shot-next]').click();
  await expect(gallery.locator('[data-shot-slide]:not(.hidden)')).toHaveAttribute('data-shot-theme', 'light');
  await expect(gallery.locator('[data-shot-counter]')).toHaveText(`2 / ${lightCount}`);

  // Back to All restores the full list; the Spanish page localizes the chips.
  await gallery.locator('[data-shot-filter="all"]').click();
  await expect(gallery.locator('[data-shot-thumb]:not(.hidden)')).toHaveCount(themes.length);

  const thumbs = gallery.locator('[data-shot-thumbs]');
  await expect(thumbs).toHaveAttribute('role', 'group');
  await expect(gallery.locator('[role="tab"]')).toHaveCount(0);
  await expect(gallery.locator('[data-shot-thumb][aria-selected]')).toHaveCount(0);
  await expect(gallery.locator('[data-shot-thumb][aria-pressed="true"]')).toHaveCount(1);
  await gallery.locator('[data-shot-thumb]').nth(2).click();
  await expect(gallery.locator('[data-shot-thumb]').nth(2)).toHaveAttribute('aria-pressed', 'true');
  await gallery.locator('[data-shot-thumb]').nth(2).focus();
  await page.keyboard.press('ArrowRight');
  await expect(gallery.locator('[data-shot-thumb]').nth(3)).toBeFocused();
  await expect(gallery.locator('[data-shot-thumb]').nth(3)).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/es/apps/cyberlauncher/', { waitUntil: 'load' });
  await expect(page.locator('[data-shot-filter]')).toHaveText(['Todos', 'Oscuro', 'Gris', 'Claro']);

  // An app with dark captures only never shows the filter row.
  await page.goto('/apps/cyberclock/', { waitUntil: 'load' });
  await expect(page.locator('[data-shot-gallery]')).toBeVisible();
  await expect(page.locator('[data-shot-filters]')).toHaveCount(0);

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('catalog search finds apps by features not present in the tagline', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'load' });
  const search = page.locator('[data-catalog-search]');
  const clockCard = page.locator('[data-app-group]').filter({ has: page.locator('a[href="/es/apps/cyberclock/"]') });
  const wallCard = page.locator('[data-app-group]').filter({ has: page.locator('a[href="/es/apps/cyberwall/"]') });

  await search.fill('alarma');
  await expect(clockCard).toBeVisible();
  await expect(wallCard).toBeHidden();

  await search.fill('texto sin coincidencias');
  await expect(page.locator('[data-app-group]:visible')).toHaveCount(0);
  await expect(page.locator('[data-catalog-empty]')).toBeVisible();

  await page.goto('/', { waitUntil: 'load' });
  await page.locator('[data-catalog-search]').fill('OCR');
  const snapCard = page.locator('[data-app-group]').filter({ has: page.locator('a[href="/apps/cybersnap/"]') });
  await expect(snapCard).toBeVisible();
});

test('Spanish UI uses consistent application wording and localized download label', async ({ page }) => {
  const body = async () => (await page.locator('body').innerText()) || '';

  await page.goto('/es/', { waitUntil: 'load' });
  const home = await body();
  expect(home).toContain('Explorar las aplicaciones');
  expect(home).toContain('Todas las aplicaciones');
  expect(home).toContain('Aplicaciones');
  expect(home, 'Spanish home still mixes the loanword app with aplicaciones').not.toMatch(/\bapps?\b/i);
  await expect(page.locator('header [data-nav-download]')).toHaveText('Descargas');

  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('header [data-nav-download]')).toHaveText('Downloads');
  expect(await body()).not.toMatch(/\bDescargas\b/);
});

test('Landing section strings are catalog-backed and editable in the CMS', async () => {
  const root = path.resolve(import.meta.dirname, '..');
  const ui = JSON.parse(fs.readFileSync(path.resolve(root, 'src/data/ui.json'), 'utf8'));
  const config = fs.readFileSync(path.resolve(root, 'public/admin/config.yml'), 'utf8').replace(/\r\n/g, '\n');
  const keys = [
    'homeTitle', 'homeDescription', 'appsMenuLabel', 'seeAllApps', 'showAppShortcuts',
    'commitmentsLabel', 'whyTitle', 'whySubtitle', 'desktopApp', 'appDetails',
    'exploreMoreApps', 'howToInstall', 'ourStory', 'commonQuestions',
  ];

  for (const lang of ['en', 'es']) {
    for (const key of keys) {
      expect(ui[lang][key], `ui.json is missing ${lang}.${key}`).toBeTruthy();
    }
    const start = config.indexOf(`- name: ${lang}\n`, config.indexOf('- name: ui'));
    expect(start, `CMS config is missing the ${lang} UI block`).toBeGreaterThan(-1);
    const next = config.indexOf('\n          - name: ', start + 10);
    const end = next > -1 ? next : config.indexOf('\n  - name: pages', start);
    const block = config.slice(start, end);
    const schemaKeys = new Set([...block.matchAll(/- \{ name: (\w+),/g)].map((match) => match[1]));
    for (const key of Object.keys(ui[lang])) {
      expect(schemaKeys.has(key), `CMS schema is missing ${lang}.${key}`).toBe(true);
    }
  }

  for (const file of ['README.md', 'README.es.md']) {
    const doc = fs.readFileSync(path.resolve(root, file), 'utf8');
    expect(doc, `${file} must name the CMS that /admin actually loads`).toContain('Sveltia CMS');
    expect(doc, `${file} still uses the old CMS name`).not.toContain('Decap CMS');
  }
});

test('home starter links lead to localized app pages without duplicating catalog controls', async ({ page }) => {
  for (const [home, title] of [['/', 'Where do I start?'], ['/es/', '¿Por dónde empiezo?']]) {
    await page.goto(home);
    const start = page.getByRole('region', { name: title });
    await page.locator('.hero-actions a[href="#start-here"]').click();
    await expect(start).toBeInViewport();
    await expect(start.locator('input, button')).toHaveCount(0);
    const picks = start.locator('a[href*="/apps/"]');
    await expect(picks).toHaveCount(3);
    for (const [i, slug] of ['cybersnap', 'cyberpaste', 'cybernotes'].entries()) {
      const pick = picks.nth(i);
      await expect(pick).toHaveAttribute('href', home + 'apps/' + slug + '/');
      const name = await pick.locator('h3').innerText();
      await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(1);
    }
    await start.locator('a[href="#apps"]').click();
    await expect(page.locator('[data-catalog-search]')).toBeInViewport();
    await expect(page.locator('[data-catalog-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('home keeps the five commitments in one strip and uses real use cases below', async ({ page }) => {
  const en = async () => (await page.locator('body').innerText()) || '';
  await page.goto('/', { waitUntil: 'load' });
  const enBody = await en();
  expect(enBody).toContain('your way.');
  expect(enBody).toContain('Capture and explain');
  expect(enBody).toContain('Find what you copied');
  expect(enBody).not.toContain('Privacy-first');
  expect(enBody).not.toContain('100% Free');
  expect(enBody).not.toContain('Sober design');
  expect(enBody).not.toContain('no ads or accounts');
  const enStrip = page.locator('[aria-label="Our commitments"]');
  await expect(enStrip).toContainText('Free forever');
  await expect(enStrip).toContainText('No ads');
  await expect(enStrip).toContainText('No account');
  await expect(enStrip).toContainText('No app tracking');
  await expect(enStrip).toContainText('Open source (GPL-3.0-only)');

  const es = async () => (await page.locator('body').innerText()) || '';
  await page.goto('/es/', { waitUntil: 'load' });
  const esBody = await es();
  expect(esBody).toContain('a tu manera.');
  expect(esBody).toContain('Captura y explica');
  expect(esBody).toContain('Recupera lo que copiaste');
  expect(esBody).not.toContain('Privacidad primero');
  expect(esBody).not.toContain('100% Gratuito');
  expect(esBody).not.toContain('Diseño sobrio');
  expect(esBody).not.toContain('sin anuncios ni cuentas');
  const esStrip = page.locator('[aria-label="Nuestros compromisos"]');
  await expect(esStrip).toContainText('Gratis para siempre');
  await expect(esStrip).toContainText('Sin anuncios');
  await expect(esStrip).toContainText('Sin cuenta');
  await expect(esStrip).toContainText('Sin rastreo en aplicaciones');
  await expect(esStrip).toContainText('Código abierto (GPL-3.0-only)');
});

test('download cards split stack and license while home cards stay compact', async ({ page }) => {
  await page.goto('/download/', { waitUntil: 'load' });
  const enCard = page.locator('.dl-card').first();
  await expect(enCard).toContainText('Stack');
  await expect(enCard).toContainText('License');
  await expect(enCard).not.toContainText('License & Stack');
  await expect(enCard).toContainText('Open Source');

  await page.goto('/es/download/', { waitUntil: 'load' });
  const esCard = page.locator('.dl-card').first();
  await expect(esCard).toContainText('Tecnología');
  await expect(esCard).toContainText('Licencia');
  await expect(esCard).not.toContainText('Licencia y Stack');
  await expect(esCard).toContainText('Código abierto');

  await page.goto('/', { waitUntil: 'load' });
  const homeCard = page.locator('[data-app-group]').first();
  await expect(homeCard).not.toContainText('Stack');
  await expect(homeCard).not.toContainText('License');
  await expect(homeCard).not.toContainText('Desktop App');
  await expect(homeCard).toContainText('Updated');

  await page.goto('/es/', { waitUntil: 'load' });
  const esHomeCard = page.locator('[data-app-group]').first();
  await expect(esHomeCard).not.toContainText('Tecnología');
  await expect(esHomeCard).not.toContainText('Licencia');
  await expect(esHomeCard).not.toContainText('Aplicación de escritorio');
  await expect(esHomeCard).toContainText('Actualización');
});

test('primary download buttons on home and downloads open the identified modal', async ({ page }) => {
  const cases = [
    { path: '/', selector: '[data-app-group] [data-download-modal-open]', eyebrow: 'Your download has started', forWord: 'for', again: 'again', step: "That's it." },
    { path: '/es/', selector: '[data-app-group] [data-download-modal-open]', eyebrow: 'Tu descarga ha comenzado', forWord: 'para', again: 'de nuevo', step: 'Listo.' },
    { path: '/download/', selector: '.dl-card [data-download-modal-open]', eyebrow: 'Your download has started', forWord: 'for', again: 'again', step: "That's it." },
    { path: '/es/download/', selector: '.dl-card [data-download-modal-open]', eyebrow: 'Tu descarga ha comenzado', forWord: 'para', again: 'de nuevo', step: 'Listo.' },
  ];

  for (const item of cases) {
    await page.goto(item.path, { waitUntil: 'load' });
    const modal = page.locator('#cg-download-modal');
    await expect(modal).toHaveCount(1);
    await expect(modal).toHaveAttribute('aria-labelledby', 'cg-dm-title');
    await expect(modal).toHaveAttribute('aria-describedby', 'cg-dm-meta');

    const buttons = page.locator(item.selector);
    await expect(buttons).toHaveCount(publishedApps.length);
    for (const button of await buttons.all()) {
      await expect(button).toHaveAttribute('target', '_self');
      await expect(button).toHaveAttribute('data-download-modal-open', '');
      await expect(button).toHaveAttribute('data-download-icon', /./);
    }

    const button = page.locator(`${item.selector}[data-download-url]:not([data-download-url=""])`).first();
    const appName = (await button.getAttribute('data-download-app')) || '';
    expect(appName).toBeTruthy();
    const version = (await button.getAttribute('data-download-version')) || '';
    expect(version).toBeTruthy();
    await button.evaluate((el) => el.addEventListener('click', (event) => event.preventDefault(), { once: true }));
    const before = page.url();
    await button.dispatchEvent('click');
    await expect(modal).toBeVisible();
    await expect(modal.locator('[data-cg-dm-app]')).toHaveText(appName);
    await expect(modal.locator('#cg-dm-title')).toHaveText(`${appName} ${item.forWord} Windows`);
    await expect(modal.locator('.cg-dm-eyebrow')).toHaveText(item.eyebrow);
    await expect(modal.locator('[data-cg-dm-meta]')).toContainText(version);
    await expect(modal.locator('[data-cg-dm-again-label]')).toContainText(appName);
    await expect(modal.locator('[data-cg-dm-again-label]')).toContainText(item.again);
    await expect(modal.locator('[data-cg-dm-step3]')).toContainText(item.step);
    await expect(modal.locator('[data-cg-dm-icon]')).toBeVisible();
    expect(await modal.locator('[data-cg-dm-icon]').getAttribute('src')).toBeTruthy();
    await expect(modal.locator('[data-cg-dm-fallback]')).toBeHidden();
    await expect(modal.locator('.cg-dm-head img')).toHaveCount(0);
    expect(page.url()).toBe(before);
    await page.locator('[data-cg-dm-close]').click();
    await expect(modal).toBeHidden();
  }
});

test('download specs omit empty placeholders and footer headings use stronger contrast', async ({ page }) => {
  for (const path of ['/download/', '/es/download/']) {
    await page.goto(path, { waitUntil: 'load' });
    for (const card of await page.locator('.dl-card').all()) {
      const text = await card.innerText();
      expect(text).not.toContain('Standard');
      expect(text).not.toContain('Estándar');
      expect(text).not.toContain('Active');
      expect(text).not.toContain('Activo');
    }
  }

  for (const route of ['/', '/es/']) {
    await page.goto(route, { waitUntil: 'load' });
    const headings = page.locator('footer p.text-xs.font-bold.uppercase');
    await expect(headings).toHaveCount(3);
    for (const heading of await headings.all()) {
      await expect(heading).toHaveClass(/text-white\/75/);
    }
  }
});

test('robots.txt advertises the sitemap.xml alias and both sitemap paths resolve', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('Sitemap: https://cybergems.org/sitemap.xml');
  expect(robotsText).not.toContain('sitemap-index.xml');

  const index = await request.get('/sitemap-index.xml');
  const alias = await request.get('/sitemap.xml');
  expect(index.status(), '/sitemap-index.xml should resolve').toBe(200);
  expect(alias.status(), '/sitemap.xml should resolve').toBe(200);
  expect(await alias.text()).toBe(await index.text());
});

test('app pages show platform chips in the header and stack, license below', async ({ page }) => {
  for (const [route, freeLabel] of [['/apps/cybersnap/', 'Free'], ['/es/apps/cybersnap/', 'Gratis']]) {
    await page.goto(route, { waitUntil: 'load' });
    const header = page.locator('article header');
    await expect(header).toContainText('Windows 10 / 11');
    await expect(header).toContainText(route.startsWith('/es/') ? '64 bits' : '64-bit');
    await expect(header).toContainText(freeLabel);
    await expect(header).not.toContainText('C# · WPF');
    await expect(header).not.toContainText('GPL-3.0-only');

    const article = page.locator('article');
    await expect(article).toContainText('C# · WPF · .NET 10');
    await expect(article).toContainText('GPL-3.0-only');
  }
});

test('development features are separate from the current download in both locales', async ({ page }) => {
  const appsWithDevelopment = [
    ['cybermanager', 'eight accent tints', 'ocho tintes de acento', 'ten accent tints', 'diez tintes de acento'],
  ];
  for (const [locale, prefix] of [['en', ''], ['es', '/es']]) {
    for (const [slug, stableEn, stableEs, devEn, devEs] of appsWithDevelopment) {
      await page.goto(`${prefix}/apps/${slug}/`);
      const spanish = locale === 'es';
      const released = page.locator('[data-released-features]');
      const development = page.getByRole('region', { name: spanish ? 'En desarrollo' : 'In development' });
      const stable = spanish ? stableEs : stableEn;
      const upcoming = spanish ? devEs : devEn;
      if (stable) await expect(released).toContainText(stable);
      await expect(released).not.toContainText(upcoming);
      await expect(development).toBeVisible();
      await expect(development).toContainText(upcoming);
      await expect(development).toContainText(spanish ? 'No incluidas en la descarga actual.' : 'Not included in the current download.');

      const download = page.locator('[data-download-modal-open]').first();
      await expect(download).toHaveAttribute('data-download-version', /^v?\d+\.\d+\.\d+$/);
      const version = await download.getAttribute('data-download-version');
      const href = await download.getAttribute('href');
      expect(new URL(href).pathname.split('/').some(segment => segment.replace(/^v/, '') === version.replace(/^v/, ''))).toBe(true);
    }
  }
});

test('CyberPaste shows released tints and version-neutral global shortcut guidance', async ({ page }) => {
  for (const [prefix, spanish] of [['', false], ['/es', true]]) {
    await page.goto(`${prefix}/apps/cyberpaste/`);
    const article = page.locator('article');
    const released = page.locator('[data-released-features]');
    await expect(released).toContainText(spanish ? 'diez tintes de acento' : 'ten accent tints');
    await expect(released).not.toContainText(spanish ? 'siete tintes de acento' : 'seven accent tints');
    await expect(page.getByRole('region', { name: spanish ? 'En desarrollo' : 'In development' })).toHaveCount(0);
    await expect(article).toContainText(spanish
      ? 'Abre el historial con el atajo global que aparece en Configuración → General'
      : 'Open your clipboard history with the global shortcut shown in Settings → General');
    await expect(article).toContainText(spanish
      ? 'Usa el atajo global de Configuración → General desde cualquier aplicación'
      : 'Use the global shortcut from Settings → General in any app');
    await expect(released).toContainText(spanish
      ? 'el atajo de la ventana se configura en Configuración → General, Shift+M alterna la vista'
      : 'the window shortcut is configured in Settings → General, Shift+M toggles view');
    await expect(article).not.toContainText(/Alt\+Shift\+P|Ctrl\+Shift\+V/);

    const download = page.locator('[data-download-modal-open]').first();
    await expect(download).toHaveAttribute('data-download-version', /^v?\d+\.\d+\.\d+$/);
    const version = await download.getAttribute('data-download-version');
    const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
    expect(major > 1 || (major === 1 && minor >= 37), 'ten accent tints require CyberPaste 1.37.0 or later').toBe(true);
    const href = await download.getAttribute('href');
    expect(new URL(href).pathname.split('/').some(segment => segment.replace(/^v/, '') === version.replace(/^v/, ''))).toBe(true);
  }
});

test('CyberSnap searchable shortcuts are released from v1.30.0 onward', async ({ page }) => {
  for (const [prefix, spanish] of [['', false], ['/es', true]]) {
    await page.goto(`${prefix}/apps/cybersnap/`);
    const released = page.locator('[data-released-features]');
    await expect(released).toContainText(spanish ? 'Ventana de Atajos de teclado con búsqueda' : 'Searchable Keyboard Shortcuts window');
    await expect(page.getByRole('region', { name: spanish ? 'En desarrollo' : 'In development' })).toHaveCount(0);

    const download = page.locator('[data-download-modal-open]').first();
    await expect(download).toHaveAttribute('data-download-version', /^v?\d+\.\d+\.\d+$/);
    const version = await download.getAttribute('data-download-version');
    const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
    expect(major > 1 || (major === 1 && minor >= 30), 'searchable shortcuts require CyberSnap 1.30.0 or later').toBe(true);
    const href = await download.getAttribute('href');
    expect(new URL(href).pathname.split('/').some(segment => segment.replace(/^v/, '') === version.replace(/^v/, ''))).toBe(true);
  }
});

test('CyberWall released palette matches the unified picker from v2.8.0 onward', async ({ page }) => {
  for (const [prefix, spanish] of [['', false], ['/es', true]]) {
    await page.goto(`${prefix}/apps/cyberwall/`);
    const released = page.locator('[data-released-features]');
    const palette = released.getByText(spanish ? /diez tintes de acento/ : /ten accent tints/);
    await expect(palette).toContainText(spanish ? 'Fucsia, Rosa, Rojo, Coral' : 'Pink, Rose, Red, Coral');
    await expect(palette).not.toContainText(spanish ? 'Verde azulado' : 'Teal');
    await expect(page.getByRole('region', { name: spanish ? 'En desarrollo' : 'In development' })).toHaveCount(0);

    const download = page.locator('[data-download-modal-open]').first();
    await expect(download).toHaveAttribute('data-download-version', /^v?\d+\.\d+\.\d+$/);
    const version = await download.getAttribute('data-download-version');
    const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
    expect(major > 2 || (major === 2 && minor >= 8), 'unified palette requires CyberWall 2.8.0 or later').toBe(true);
    const href = await download.getAttribute('href');
    expect(new URL(href).pathname.split('/').some(segment => segment.replace(/^v/, '') === version.replace(/^v/, ''))).toBe(true);
  }
});

test('JSON-LD exposes features, screenshots and versions', async ({ page }) => {
  const collect = async () => {
    const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    return scripts.flatMap((text) => {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [parsed];
    });
  };

  await page.goto('/', { waitUntil: 'load' });
  const homeLd = await collect();
  const list = homeLd.find((item) => item['@type'] === 'ItemList');
  expect(list).toBeTruthy();
  expect(list.itemListElement.length).toBeGreaterThan(0);
  for (const entry of list.itemListElement) {
    expect(Array.isArray(entry.featureList)).toBe(true);
    expect(entry.featureList.length).toBeGreaterThan(0);
    expect(entry.screenshot).toMatch(/^https:\/\/cybergems\.org\//);
    expect(entry.softwareVersion).toBeTruthy();
  }

  const app = publishedApps[0];
  await page.goto(`/apps/${app.slug}/`, { waitUntil: 'load' });
  const appLd = (await collect()).find((item) => item['@type'] === 'SoftwareApplication');
  expect(appLd).toBeTruthy();
  const version = await page.locator('[data-download-version]').first().getAttribute('data-download-version');
  expect(version).toBeTruthy();
  expect(appLd.softwareVersion).toBe(version);
  expect(appLd.screenshot).toMatch(/^https:\/\/cybergems\.org\//);
  expect(Array.isArray(appLd.featureList)).toBe(true);
  expect(appLd.featureList.length).toBeGreaterThan(0);
});

test('catalog screenshots load lazily after the first row', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  const previews = page.locator('#catalog-grid article [data-preview] img');
  await expect(previews).toHaveCount(publishedApps.length);
  for (let index = 0; index < publishedApps.length; index += 1) {
    await expect(previews.nth(index)).toHaveAttribute('loading', index < 3 ? 'eager' : 'lazy');
  }
});

test('catalog and downloads agree on task searches and portable formats', async ({ page }) => {
  for (const path of ['/', '/download/', '/es/', '/es/download/']) {
    await page.goto(path);
    const cards = page.locator('[data-search]:visible');
    const input = page.locator('input[type=search]');
    const formats = await page.locator('a[data-umami-event-format="portable"]').evaluateAll(links =>
      links.map(link => [link.innerText, new URL(link.href).pathname.split('.').pop()]));
    expect(formats.length).toBeGreaterThan(0);
    for (const [label, extension] of formats) expect(label).toContain('.' + extension);
    const cases = path.startsWith('/es/')
      ? [['grabar pantalla', 'CyberSnap'], ['captura de pantalla', 'CyberSnap'], ['fotos', 'CyberViewer'], ['bloquear internet', 'CyberWall'], ['copiar', 'CyberPaste']]
      : [['record screen', 'CyberSnap'], ['photos', 'CyberViewer'], ['block internet', 'CyberWall'], ['copy', 'CyberPaste']];
    for (const [query, name] of cases) {
      await input.fill(query);
      await expect(cards).toHaveCount(1);
      await expect(cards).toHaveAttribute('data-search', new RegExp('^' + name));
    }
    await input.fill('OCR');
    await expect(cards).toHaveCount(2);
    await input.fill('');
    await expect(cards).toHaveCount(publishedApps.length);
  }
});

test('search edit menu preserves selection and updates filtered results', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const path of ['/es/', '/download/', '/es/docs/', '/docs/cybersnap/']) {
    await page.goto(path);
    const input = page.locator('input[type=search]');
    const menu = page.locator('#edit-menu');
    const open = () => input.click({ button: 'right', position: { x: 10, y: 15 } });
    const command = name => menu.locator('[data-command="' + name + '"]');
    await input.pressSequentially('CyberWall');
    await open();
    await expect(menu).toBeVisible();
    await expect(command('selectAll')).toHaveText(path.startsWith('/es/') ? /Seleccionar todo/ : /Select all/);
    await command('selectAll').click();
    await open();
    await command('cut').click();
    await expect(input).toHaveValue('');
    await open();
    await command('paste').click();
    await expect(input).toHaveValue('CyberWall');
    if (path.includes('/docs/')) await expect(page.locator('#guide-results a').first()).toContainText('CyberWall');
    else await expect(page.locator('[data-search]:visible')).toHaveCount(1);
    await open();
    await command('undo').click();
    await expect(input).toHaveValue('');
    await open();
    await command('redo').click();
    await expect(input).toHaveValue('CyberWall');
  }
});

test('support routes to app repositories and release notes use the page language', async ({ page }) => {
  for (const prefix of ['', '/es']) {
    await page.goto(prefix + '/contact/');
    await page.locator('#issues summary').click();
    const links = page.locator('#issues li a');
    await expect(links).toHaveCount(publishedApps.length);
    for (const link of await links.all()) {
      const app = (await link.innerText()).trim().split(' ')[0];
      await expect(link).toHaveAttribute('href', 'https://github.com/CyberGems/' + app + '/issues/new/choose');
    }
    await page.goto(prefix + '/changelog/');
    const lang = prefix ? 'es' : 'en';
    await expect(page.locator('.release-notes[lang="' + lang + '"]').first()).toBeAttached();
    await expect(page.locator('[data-release-card] > p').first()).not.toBeEmpty();
  }
});

test('About links to every app and changelog filters keep matching releases', async ({ page }) => {
  for (const prefix of ['', '/es']) {
    await page.goto(prefix + '/about/');
    const links = page.locator('.suite-ring a');
    await expect(links).toHaveCount(publishedApps.length);
    for (const link of await links.all()) {
      const name = await link.getAttribute('aria-label');
      await expect(link).toHaveAttribute('href', prefix + '/apps/' + name.toLowerCase() + '/');
    }

    await page.goto(prefix + '/changelog/');
    const filter = page.locator('[data-release-filter]').nth(1);
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    const slug = await filter.getAttribute('data-release-filter');
    const visible = page.locator('[data-release-card]:visible');
    await expect(visible.first()).toBeVisible();
    for (const card of await visible.all()) await expect(card).toHaveAttribute('data-app', slug);
    await page.locator('[data-release-filter="all"]').click();
    await expect(page.locator('[data-release-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  }
});

test('release links preserve filters across sharing, history and language changes', async ({ page, baseURL }) => {
  await page.goto('/es/changelog/?ref=test');
  const filter = page.locator('[data-release-filter]').nth(1);
  const slug = await filter.getAttribute('data-release-filter');
  await filter.click();
  const shared = new URL('/es/changelog/#' + slug, baseURL).href;
  const copy = page.locator('[data-copy-releases]');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async url => { window.copiedLink = url; } },
    });
  });
  await copy.click();
  await expect(copy).toHaveText('Enlace copiado');
  expect(await page.evaluate(() => window.copiedLink)).toBe(shared);
  await page.locator('[data-release-filter="all"]').click();
  expect(new URL(page.url()).hash).toBe('');
  await page.goBack();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await page.goForward();
  await expect(page.locator('[data-release-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto(shared);
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await page.locator('a[lang="en"]').click();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  expect(new URL(page.url()).hash).toBe('#' + slug);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await copy.click();
  await expect(page.locator('[data-copy-fallback] code')).toHaveText(new URL('/changelog/#' + slug, baseURL).href);
  await page.goto('/changelog/#%zz');
  await expect(page.locator('[data-release-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
});

test('all orbit links fit and localized screenshots open and return focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const lang of ['en', 'es']) {
    await page.goto(lang === 'es' ? '/es/' : '/');
    const stage = page.locator('.hero-stage-container');
    const bounds = await stage.boundingBox();
    for (const link of await stage.locator('a').all()) {
      const box = await link.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(bounds.x);
      expect(box.y).toBeGreaterThanOrEqual(bounds.y);
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
      expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height);
    }
    const first = stage.locator('a').first();
    await first.focus();
    await expect(stage.locator('.orbit-detail')).toContainText(await first.getAttribute('data-name'));
    const preview = page.locator('[data-preview]').first();
    const dialog = page.locator('#catalog-preview');
    await preview.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveAttribute('src', new RegExp('-' + lang + '[.]webp$'));
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(preview).toBeFocused();
    await preview.click();
    await dialog.getByRole('button').click();
    await expect(dialog).toBeHidden();
  }
});
