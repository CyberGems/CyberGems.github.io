import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { publishedAppSlugs } from './data/apps';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['windows', 'productivity', 'privacy', 'security', 'performance', 'media']),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    readingTime: z.number().int().positive(),
    keywords: z.array(z.string()).min(1),
    image: z.string().startsWith('/'),
    imageAlt: z.string().min(1),
    featured: z.boolean().default(false),
    app: z.enum(publishedAppSlugs as [string, ...string[]]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
