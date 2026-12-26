import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { apps } from '../../../data/apps';
import { WIKIS_DIR, addHeadingIds, guideTitle, headingText, listDocs, localizedDoc } from '../../../data/docs';
import type { Lang } from '../../../data/ui';

export function getStaticPaths() {
  return ['en', 'es'].map(locale => ({ params: { locale } }));
}

export function GET({ params: { locale } }: { params: { locale: Lang } }) {
  const pages = listDocs();
  const index = pages.filter(page => !page.slug.endsWith('-es')).flatMap(page => {
    const source = localizedDoc(page, locale, pages);
    const app = apps.find(app => app.slug === page.appDir)!.name;
    const guide = guideTitle(page.slug, locale);
    const path = (locale === 'es' ? '/es' : '') + '/docs/' + page.appDir + '/' + (page.slug ? page.slug + '/' : '');
    const md = readFileSync(join(WIKIS_DIR, source.appDir, source.file), 'utf8');
    const html = addHeadingIds(marked.parse(md, { async: false }));
    const headings = [...html.matchAll(/<h([1-6]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)];
    return headings.map(([tag, , id, inner], i) => {
      const body = html.slice(headings[i].index! + tag.length, headings[i + 1]?.index);
      const text = headingText(body.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
      return { app, guide, title: headingText(inner), text, href: path + '#' + id };
    });
  });
  return Response.json(index);
}
