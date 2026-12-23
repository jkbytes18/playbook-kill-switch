// Prints the full playbook in both languages (NAV-4, TEC-5) with the Chromium that the tests already use.
// Run after "npm run build", then build again: the page with the link shows the new size and hash.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { sha256 } from '../src/tools/package.ts';
import { bookFingerprint, bookOf, bookStyles } from './lib/book.ts';
import { root } from './lib/files.ts';

const record = join(root, 'src/data/playbook.json');
const playbook = JSON.parse(readFileSync(record, 'utf8')) as Record<'pt' | 'en', { file: string; bytes: number; sha256: string; source: string }>;
mkdirSync(join(root, 'public/downloads'), { recursive: true });
const browser = await chromium.launch();
for (const lang of ['pt', 'en'] as const) {
  // Nothing is loaded from anywhere: the page is one string and scripts are off.
  const context = await browser.newContext({ javaScriptEnabled: false, offline: true, colorScheme: 'light' });
  const page = await context.newPage();
  await page.setContent(bookOf(lang).replace('</head>', () => `<style>${bookStyles()}</style></head>`));
  const label = { pt: 'Página', en: 'Page' }[lang];
  const pdf = await page.pdf({
    preferCSSPageSize: true, printBackground: true, tagged: true, outline: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;padding:0 14mm;font:8px Arial;color:#444;text-align:right">Playbook Kill Switch. ${label} <span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
  });
  const entry = playbook[lang];
  writeFileSync(join(root, 'public/downloads', entry.file), pdf);
  Object.assign(entry, { bytes: pdf.length, sha256: sha256(pdf), source: bookFingerprint(lang) });
  console.log(`${entry.file}: ${pdf.length} bytes`);
}
await browser.close();
writeFileSync(record, `${JSON.stringify(playbook, null, 2)}\n`);
