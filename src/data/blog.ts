import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './ui';
import { getApp, type CyberApp } from './apps';

export type BlogPost = CollectionEntry<'blog'> & { slug: string };
export type BlogCategory = BlogPost['data']['category'];
export type BlogAppSlug = BlogPost['data']['app'];

export async function getBlogPosts(lang: Lang): Promise<BlogPost[]> {
  const prefix = `${lang}/`;
  const posts = await getCollection('blog', ({ id, data }) => id.startsWith(prefix) && !data.draft);
  return posts
    .map((post) => ({ ...post, slug: post.id.slice(prefix.length) }))
    .sort((a, b) => {
      const featured = Number(b.data.featured) - Number(a.data.featured);
      if (featured) return featured;
      const date = b.data.published.getTime() - a.data.published.getTime();
      if (date) return date;
      return a.data.title.localeCompare(b.data.title, lang);
    });
}

export function blogPath(slug: string, lang: Lang): string {
  return `${lang === 'en' ? '' : '/es'}/blog/${slug}/`;
}

export function blogAppPath(app: BlogAppSlug, lang: Lang): string {
  return `${lang === 'en' ? '' : '/es'}/apps/${app}/`;
}

export function blogApp(app: BlogAppSlug, lang: Lang): CyberApp {
  const found = getApp(app);
  if (!found) throw new Error(`Blog post references unpublished or unknown app: ${app}`);
  return found;
}

export function blogAppText(app: BlogAppSlug, lang: Lang): { name: string; icon: string | undefined; tagline: string } {
  const found = blogApp(app, lang);
  return { name: found.name, icon: found.icon, tagline: found.tagline[lang] };
}

export function formatBlogDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function blogCategoryLabel(category: BlogCategory, lang: Lang): string {
  const labels: Record<Lang, Record<BlogCategory, string>> = {
    en: {
      windows: 'Windows',
      productivity: 'Productivity',
      privacy: 'Privacy',
      security: 'Security',
      performance: 'Performance',
      media: 'Media',
    },
    es: {
      windows: 'Windows',
      productivity: 'Productividad',
      privacy: 'Privacidad',
      security: 'Seguridad',
      performance: 'Rendimiento',
      media: 'Multimedia',
    },
  };
  return labels[lang][category];
}

export const blogCopy = {
  en: {
    title: 'Blog',
    metaTitle: 'Blog — CyberGems',
    metaDescription: 'Practical Windows guides for productivity, privacy, security, clipboard history, OCR, and getting more from the CyberGems suite.',
    subtitle: 'Practical answers for everyday Windows work, from clipboard history and productivity to privacy, security and the CyberGems apps.',
    eyebrow: 'CyberGems guides',
    featured: 'Featured guide',
    allGuides: 'All guides',
    readArticle: 'Read guide',
    minRead: '{count} min read',
    byCyberGems: 'By CyberGems',
    download: 'Download for Windows',
    related: 'Related guides',
    backToBlog: '← All guides',
    updated: 'Updated {date}',
    articleLanguage: 'Article language',
    viewApp: 'Explore {app}',
    tryApp: 'Try {app}',
    allApps: 'Browse all CyberGems apps',
    tryAppText: '{tagline}',
    guidesForApp: 'Practical {app} guides',
    guidesForAppText: 'Guides for this app, written for everyday Windows work.',
    guidesForAppEmpty: 'No guides for this app yet.',
  },
  es: {
    title: 'Blog',
    metaTitle: 'Blog — CyberGems',
    metaDescription: 'Guías prácticas de Windows sobre productividad, privacidad, seguridad, historial del portapapeles, OCR y la suite CyberGems.',
    subtitle: 'Respuestas prácticas para el trabajo diario en Windows, desde el historial del portapapeles y la productividad hasta la privacidad, la seguridad y las aplicaciones CyberGems.',
    eyebrow: 'Guías CyberGems',
    featured: 'Guía destacada',
    allGuides: 'Todas las guías',
    readArticle: 'Leer guía',
    minRead: '{count} min de lectura',
    byCyberGems: 'Por CyberGems',
    download: 'Descargar para Windows',
    related: 'Guías relacionadas',
    backToBlog: '← Todas las guías',
    updated: 'Actualizado el {date}',
    articleLanguage: 'Idioma del artículo',
    viewApp: 'Explorar {app}',
    tryApp: 'Prueba {app}',
    allApps: 'Explorar todas las aplicaciones CyberGems',
    tryAppText: '{tagline}',
    guidesForApp: 'Guías prácticas de {app}',
    guidesForAppText: 'Guías de esta aplicación, pensadas para el trabajo diario en Windows.',
    guidesForAppEmpty: 'Todavía no hay guías para esta aplicación.',
  },
} satisfies Record<Lang, Record<string, string>>;
