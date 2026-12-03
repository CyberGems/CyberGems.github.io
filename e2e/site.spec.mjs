import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const suitePath = path.resolve(import.meta.dirname, '..', 'dist', 'suite.json');
const suite = JSON.parse(fs.readFileSync(suitePath, 'utf8'));
const publishedApps = suite.apps || [];

const CORE_ROUTES = [
  ['/', 'en'],
  ['/es/', 'es'],
  ['/download/', 'en'],
  ['/es/download/', 'es'],
  ['/docs/', 'en'],
  ['/es/docs/', 'es'],
  ['/changelog/', 'en'],
  ['/es/changelog/', 'es'],
  ['/about/', 'en'],
  ['/es/about/', 'es'],
  ['/faq/', 'en'],
  ['/es/faq/', 'es'],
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

test('navigation menus expose all published apps in desktop and mobile layouts', async ({ page, baseURL }, testInfo) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  await page.goto('/', { waitUntil: 'load' });

  if (testInfo.project.name === 'desktop') {
    const toggle = page.locator('[data-apps-toggle]');
    const panel = page.locator('#desktop-apps-menu');
    await toggle.click();
    await expect(panel).toBeVisible();
    for (const app of publishedApps) {
      await expect(panel.locator(`a[href="/apps/${app.slug}"]`)).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  } else {
    const menuToggle = page.locator('[data-mobile-menu-toggle]');
    const mobileMenu = page.locator('#mobile-menu');
    await menuToggle.click();
    await expect(mobileMenu).toBeVisible();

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

test('every published app page renders cleanly in EN and ES', async ({ page, baseURL }) => {
  const { pageErrors, sameOriginFailures } = attachMonitors(page, baseURL);
  expect(publishedApps.length).toBeGreaterThan(0);

  for (const app of publishedApps) {
    for (const [route, lang] of [[`/apps/${app.slug}/`, 'en'], [`/es/apps/${app.slug}/`, 'es']]) {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `Unexpected status for ${route}`).toBe(200);
      await expect(page.locator('main h1').first()).toBeVisible();
      await assertCleanPage(page, lang);
    }
  }

  expect(sameOriginFailures).toEqual([]);
  expect(pageErrors).toEqual([]);
});
