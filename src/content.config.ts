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
        story: z.string().optional(), // shown on the sticky note when the photo is clicked
        time: z.string().optional(),  // free text, e.g. "08.10" or "jam 6 pagi"

      }),
    ),
  }),
});

// Interests: reviews of things I like. `note` is the one-liner on cards; the markdown body is the full review.
const interests = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/interests' }),
  schema: z.object({
    type: z.enum(['puzzle', 'book', 'film', 'series', 'music', 'game', 'place', 'other']),
    title: z.string(),
    creator: z.string().optional(),
    status: z.enum(['now', 'done', 'later']),
    note: z.string(),
    cover: z.string().optional(),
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
    preview: z.array(z.object({ src: z.string(), alt: z.string() })).default([]), // a few inside pages
    pdf: z.string().optional(),         // full zine as a PDF, if shared that way
    orderUrl: z.string().optional(),    // where to get a printed copy (DM, shop, form)
    orderLabel: z.string().optional(),
  }),
});

// About: one file, src/content/about/index.md. Used by /about/ and the home profile panel.
const about = defineCollection({
  loader: glob({ pattern: 'index.md', base: './src/content/about' }),
  schema: z.object({
    handle: z.string(),
    photo: z.string().optional(),
    bio: z.string(),
    status: z.string().optional(),
    interests: z.array(z.string()).default([]),
    favourites: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  }),
});

export const collections = { diary, albums, interests, zine, about };
