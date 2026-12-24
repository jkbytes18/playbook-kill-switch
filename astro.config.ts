import mdx from '@astrojs/mdx';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { site } from './src/data/site.ts';

/** Every shared component and state on one page. Exists only while developing, so production answers 404. */
const styleguide: AstroIntegration = {
  name: 'styleguide',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: '/styleguide', entrypoint: './src/dev/styleguide.astro' });
    },
  },
};

// Everything here serves one goal: a strict Content-Security-Policy with no exceptions (TEC-3).
export default defineConfig({
  site: site.origin,
  output: 'static',
  // Keeps /en/ as a folder and every other page as a single file.
  build: { format: 'preserve', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  // The default highlighter writes style attributes, which the policy forbids.
  markdown: { syntaxHighlight: false },
  integrations: [mdx(), styleguide],
  vite: { build: { assetsInlineLimit: 0, sourcemap: false } },
});
