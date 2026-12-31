import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceRoot = path.join(root, 'src', 'content', 'blog');
const dist = path.join(root, 'dist');
const site = 'https://cybergems.org';
const locales = ['en', 'es'];
const categories = ['windows', 'productivity', 'privacy', 'security', 'performance', 'media'];
const appSlugs = (() => {
  const source = fs.readFileSync(path.join(root, 'src', 'data', 'apps.ts'), 'utf8');
  return [...source.matchAll(/import\s+\w+\s+from\s+'\.\/apps\/([a-z0-9-]+)\.json'/g)]
    .map((m) => m[1])
    .filter((slug) => {
      const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'apps', `${slug}.json`), 'utf8'));
      return manifest.published === true;
    });
})();

function readPosts(lang) {
  const directory = path.join(sourceRoot, lang);
  return fs.readdirSync(directory)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => {
      const raw = fs.readFileSync(path.join(directory, file), 'utf8');
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      assert(match, `${lang}/${file} has no valid frontmatter`);
      const [, frontmatter, body] = match;
      const field = (name) => frontmatter.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].trim() ?? '';
      const slug = file.replace(/\.md$/, '');
      return {
        file,
        slug,
        raw,
        body,
        title: field('title').replace(/^['"]|['"]$/g, ''),
        description: field('description').replace(/^['"]|['"]$/g, ''),
        category: field('category'),
        published: field('published'),
        updated: field('updated'),
        readingTime: field('readingTime'),
        featured: field('featured'),
        image: field('image').replace(/^['"]|['"]$/g, ''),
        imageAlt: field('imageAlt').replace(/^['"]|['"]$/g, ''),
        app: field('app').replace(/^['"]|['"]$/g, ''),
        keywords: [...frontmatter.matchAll(/^\s+-\s+(.+)$/gm)].map((item) => item[1].trim()),
      headings: [...body.matchAll(/^(##+)\s+(.+)$/gm)].map((item) => `${item[1].length}:${item[2].trim()}`),
      listItems: [...body.matchAll(/^\s*(?:-|\d+\.)\s+/gm)].length,
      words: body.trim().split(/\s+/).length,
      links: [...body.matchAll(/\]\(([^)]+)\)/g)].map((item) => item[1]),
    };
  });
}

function readHtml(relative) {
  const file = path.join(dist, relative);
  assert(fs.existsSync(file), `Missing built page: ${relative}`);
  return fs.readFileSync(file, 'utf8');
}

function attribute(html, pattern, label) {
  const match = html.match(pattern);
  assert(match, `Missing ${label}`);
  return match[1];
}

function jsonLd(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return blocks.flatMap((block) => {
    const parsed = JSON.parse(block[1]);
    return Array.isArray(parsed) ? parsed : [parsed];
  });
}

const posts = Object.fromEntries(locales.map((lang) => [lang, readPosts(lang)]));
for (const lang of locales) {
  assert(posts[lang].length >= 8, `${lang} must contain at least eight articles`);
  for (const post of posts[lang]) {
    assert(post.title.length > 10, `${lang}/${post.file} has a short title`);
    assert(post.description.length >= 40, `${lang}/${post.file} has a short description`);
    assert(post.description.length <= 180, `${lang}/${post.file} description is too long`);
    assert(categories.includes(post.category.replace(/^['"]|['"]$/g, '')), `${lang}/${post.file} has an invalid category`);
    assert(appSlugs.includes(post.app), `${lang}/${post.file} references an unpublished or unknown app: ${post.app}`);
    const appManifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'apps', `${post.app}.json`), 'utf8'));
    assert(appManifest.published === true, `${lang}/${post.file} references unpublished app ${post.app}`);

    assert(Number(post.readingTime) > 0, `${lang}/${post.file} has no reading time`);
    assert(post.keywords.length > 0, `${lang}/${post.file} has no keywords`);
    assert(post.image.startsWith(`/screenshots/${post.app}/`), `${lang}/${post.file} has an invalid featured image path for ${post.app}`);
    assert(post.image.endsWith(`-${lang}.webp`), `${lang}/${post.file} featured image does not match the article locale`);
    assert(fs.existsSync(path.join(root, 'public', post.image.replace(/^\//, ''))), `${lang}/${post.file} featured image does not exist`);
    assert(post.imageAlt.length >= 20, `${lang}/${post.file} has no meaningful featured image alt text`);
    assert(post.words >= 350, `${lang}/${post.file} is too short for the pilot`);
    assert(post.headings.length >= 4, `${lang}/${post.file} needs more sections`);
  }
}

const enSlugs = posts.en.map((post) => post.slug).sort();
const esSlugs = posts.es.map((post) => post.slug).sort();
assert.deepEqual(esSlugs, enSlugs, 'EN and ES article slugs differ');

for (const en of posts.en) {
  const es = posts.es.find((post) => post.slug === en.slug);
  assert(es, `Missing Spanish translation for ${en.slug}`);
  assert.equal(es.category, en.category, `Category differs for ${en.slug}`);
  assert.equal(es.app, en.app, `App differs for ${en.slug}`);
  assert.equal(es.featured, en.featured, `Featured state differs for ${en.slug}`);
  assert.equal(es.readingTime, en.readingTime, `Reading time differs for ${en.slug}`);
  assert.equal(es.keywords.length, en.keywords.length, `Keyword count differs for ${en.slug}`);
  assert.notEqual(es.imageAlt, en.imageAlt, `Featured image alt text duplicates English for ${en.slug}`);
  assert.deepEqual(es.headings.map((heading) => heading.split(':')[0]), en.headings.map((heading) => heading.split(':')[0]), `Heading structure differs for ${en.slug}`);
  assert.equal(es.listItems, en.listItems, `List structure differs for ${en.slug}`);
  assert.notEqual(es.body.trim(), en.body.trim(), `Spanish body duplicates English for ${en.slug}`);

  for (const [lang, post] of [['en', en], ['es', es]]) {
    for (const link of post.links) {
      if (!link.startsWith('/')) continue;
      const blogMatch = link.match(/^\/(es\/)?blog\/([^/]+)\/$/);
      if (blogMatch) {
        assert.equal(Boolean(blogMatch[1]), lang === 'es', `${lang}/${post.file} links to the wrong blog locale: ${link}`);
        assert(enSlugs.includes(blogMatch[2]), `${lang}/${post.file} links to a missing article: ${link}`);
      }
      const appLink = link.match(/^\/(es\/)?apps\/([a-z0-9-]+)\/$/);
      if (appLink) {
        assert.equal(Boolean(appLink[1]), lang === 'es', `${lang}/${post.file} has an unlocalized app link: ${link}`);
        assert(appSlugs.includes(appLink[2]), `${lang}/${post.file} links to an unpublished or unknown app: ${link}`);
      }
      if (link === '/download/' || link === '/es/download/') {
        assert.equal(link.startsWith('/es/'), lang === 'es', `${lang}/${post.file} has an unlocalized download link: ${link}`);
      }
    }
  }
}

for (const lang of locales) {
  const prefix = lang === 'es' ? 'es/' : '';
  const index = readHtml(`${prefix}blog/index.html`);
  const indexUrl = `${site}/${prefix}blog/`;
  assert.equal(attribute(index, /<link rel="canonical" href="([^"]+)"/i, 'index canonical'), indexUrl);
  const indexSchemas = jsonLd(index);
  const blog = indexSchemas.find((item) => item['@type'] === 'Blog');
  assert(blog, `${lang} blog index has no Blog schema`);
  assert.equal(blog.blogPost.length, posts[lang].length, `${lang} Blog schema has the wrong article count`);
  for (const post of posts[lang]) {
    assert(index.includes(`src="${post.image}"`), `${lang} blog index is missing the featured image for ${post.slug}`);
  }

  for (const post of posts[lang]) {
    const html = readHtml(`${prefix}blog/${post.slug}/index.html`);
    const url = `${site}/${prefix}blog/${post.slug}/`;
    const enUrl = `${site}/blog/${post.slug}/`;
    const esUrl = `${site}/es/blog/${post.slug}/`;
    assert.equal(attribute(html, /<link rel="canonical" href="([^"]+)"/i, `${post.slug} canonical`), url);
    assert.equal(attribute(html, /<link rel="alternate" hreflang="en" href="([^"]+)"/i, `${post.slug} EN alternate`), enUrl);
    assert.equal(attribute(html, /<link rel="alternate" hreflang="es" href="([^"]+)"/i, `${post.slug} ES alternate`), esUrl);
    assert.equal(attribute(html, /<link rel="alternate" hreflang="x-default" href="([^"]+)"/i, `${post.slug} x-default`), enUrl);
    assert.equal(attribute(html, /<meta property="og:type" content="([^"]+)"/i, `${post.slug} OG type`), 'article');
    assert.equal(attribute(html, /<meta property="og:image" content="([^"]+)"/i, `${post.slug} OG image`), `${site}${post.image}`);
    assert(attribute(html, /<meta property="article:published_time" content="([^"]+)"/i, `${post.slug} publication time`));
    assert(attribute(html, /<meta property="article:modified_time" content="([^"]+)"/i, `${post.slug} modification time`));
    const schemas = jsonLd(html);
    const article = schemas.find((item) => item['@type'] === 'BlogPosting');
    assert(article, `${lang}/${post.slug} has no BlogPosting schema`);
    assert.equal(article.headline, post.title, `${lang}/${post.slug} schema headline differs`);
    assert.equal(article.mainEntityOfPage['@id'], url, `${lang}/${post.slug} schema URL differs`);
    assert.equal(article.inLanguage, lang, `${lang}/${post.slug} schema language differs`);
    assert.equal(article.image, `${site}${post.image}`, `${lang}/${post.slug} schema image differs`);
    assert(html.includes(`src="${post.image}"`), `${lang}/${post.slug} has no featured image`);
    assert(html.includes(`alt="${post.imageAlt}"`), `${lang}/${post.slug} has no featured image alt text`);
    assert(html.includes(`href="${lang === 'es' ? '/es' : ''}/apps/${post.app}/"`), `${lang}/${post.slug} has no ${post.app} CTA`);
    assert(html.includes(`href="${lang === 'es' ? '/es' : ''}/download/"`), `${lang}/${post.slug} has no download CTA`);
  }
}

const sitemap = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
for (const lang of locales) {
  const prefix = lang === 'es' ? 'es/' : '';
  assert(sitemap.includes(`${site}/${prefix}blog/`), `${lang} blog index missing from sitemap`);
  for (const post of posts[lang]) {
    assert(sitemap.includes(`${site}/${prefix}blog/${post.slug}/`), `${lang}/${post.slug} missing from sitemap`);
  }
}

console.log(`Blog verified: ${posts.en.length} bilingual articles, ${posts.en.length * 2} rendered pages, schema, canonicals, hreflang, CTAs and sitemap.`);
