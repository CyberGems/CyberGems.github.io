import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './ui';

export type BlogPost = CollectionEntry<'blog'> & { slug: string };
export type BlogCategory = BlogPost['data']['category'];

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

export function formatBlogDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function blogCategoryLabel(category: BlogCategory, lang: Lang): string {
  const labels = {
    en: { windows: 'Windows', productivity: 'Productivity', privacy: 'Privacy' },
    es: { windows: 'Windows', productivity: 'Productividad', privacy: 'Privacidad' },
  };
  return labels[lang][category];
}

export const blogCopy = {
  en: {
    title: 'Blog',
    metaTitle: 'Blog — CyberGems',
    metaDescription: 'Practical Windows guides for productivity, privacy, clipboard history, OCR, and getting more from the CyberGems suite.',
    subtitle: 'Practical answers for everyday Windows work, from clipboard history and productivity to privacy and the CyberGems apps.',
    eyebrow: 'CyberGems guides',
    featured: 'Featured guide',
    allGuides: 'All guides',
    readArticle: 'Read guide',
    minRead: '{count} min read',
    byCyberGems: 'By CyberGems',
    tryCyberPaste: 'Try CyberPaste',
    tryDescription: 'Keep a searchable, local history of everything you copy. No account required.',
    viewCyberPaste: 'Explore CyberPaste',
    download: 'Download for Windows',
    related: 'Related guides',
    backToBlog: '← All guides',
    updated: 'Updated {date}',
    articleLanguage: 'Article language',
  },
  es: {
    title: 'Blog',
    metaTitle: 'Blog — CyberGems',
    metaDescription: 'Guías prácticas de Windows sobre productividad, privacidad, historial del portapapeles, OCR y la suite CyberGems.',
    subtitle: 'Respuestas prácticas para el trabajo diario en Windows, desde el historial del portapapeles y la productividad hasta la privacidad y las aplicaciones CyberGems.',
    eyebrow: 'Guías CyberGems',
    featured: 'Guía destacada',
    allGuides: 'Todas las guías',
    readArticle: 'Leer guía',
    minRead: '{count} min de lectura',
    byCyberGems: 'Por CyberGems',
    tryCyberPaste: 'Prueba CyberPaste',
    tryDescription: 'Conserva un historial local y buscable de todo lo que copias. No requiere cuenta.',
    viewCyberPaste: 'Explorar CyberPaste',
    download: 'Descargar para Windows',
    related: 'Guías relacionadas',
    backToBlog: '← Todas las guías',
    updated: 'Actualizado el {date}',
    articleLanguage: 'Idioma del artículo',
  },
} satisfies Record<Lang, Record<string, string>>;
