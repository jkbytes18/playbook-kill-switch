import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const schema = z
  .object({
    title: z.string().min(1).max(70),
    summary: z.string().min(1).max(320),
  })
  .strict();

// Keeps file names as they are, so that they match the page ids in src/data/routes.ts.
const load = (base: string) => glob({ pattern: '**/*.mdx', base, generateId: ({ entry }) => entry.replace(/\.mdx$/, '') });

export const collections = {
  pt: defineCollection({ loader: load('./src/content/pt'), schema }),
  en: defineCollection({ loader: load('./src/content/en'), schema }),
};
