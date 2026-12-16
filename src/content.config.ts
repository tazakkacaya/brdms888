import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const diary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/diary' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    excerpt: z.string(),
    cover: z.string().optional(),
    tags: z.array(z.string()).default([]),
    relatedAlbum: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const albums = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/albums' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    location: z.string().optional(),
    cover: z.string(),
    photos: z.array(
      z.object({
        src: z.string(),
        alt: z.string(),
        caption: z.string().optional(),
      }),
    ),
  }),
});

// Boredom Meter: score = how well it killed the boredom (1-5).
// boredAtStart = stamp for how bored you were when you started.
const culture = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/culture' }),
  schema: z.object({
    type: z.enum(['book', 'film', 'music', 'puzzle', 'place', 'activity']),
    title: z.string(),
    creator: z.string().optional(),
    status: z.enum(['now', 'done', 'later']),
    note: z.string(),
    meter: z.number().min(1).max(5).optional(),
    boredAtStart: z.enum(['gabut parah', 'lumayan', 'iseng']).optional(),
    date: z.coerce.date(),
  }),
});

const zine = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/zine' }),
  schema: z.object({
    issue: z.number(),
    title: z.string(),
    year: z.number(),
    status: z.enum(['coming soon', 'available', 'sold out']),
    cover: z.string(),
    description: z.string(),
    pages: z.number().optional(),
    contents: z.array(z.string()),
    availability: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { diary, albums, culture, zine };
