import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';
import { site } from './src/data/site.ts';

// Everything here serves one goal: a strict Content-Security-Policy with no exceptions (TEC-3).
export default defineConfig({
  site: site.origin,
  output: 'static',
  // Keeps /en/ as a folder and every other page as a single file.
  build: { format: 'preserve', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  // The default highlighter writes style attributes, which the policy forbids.
  markdown: { syntaxHighlight: false },
  integrations: [mdx()],
  vite: { build: { assetsInlineLimit: 0, sourcemap: false } },
});
