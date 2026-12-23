import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const schema = z
  .object({
    title: z.string().min(1).max(70),
    summary: z.string().min(1).max(320),
  })
  .strict();

export const collections = {
  pt: defineCollection({ loader: glob({ pattern: '**/*.mdx', base: './src/content/pt' }), schema }),
  en: defineCollection({ loader: glob({ pattern: '**/*.mdx', base: './src/content/en' }), schema }),
};
