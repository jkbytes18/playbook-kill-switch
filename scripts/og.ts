// Draws the image shown in link previews (NAV-5), one for each language. Run by hand when the name or colours change.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { strings } from '../src/i18n/index.ts';
import { root } from './lib/files.ts';

mkdirSync(join(root, 'public/og'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, javaScriptEnabled: false, offline: true });
for (const lang of ['pt', 'en'] as const) {
  const t = strings(lang);
  await page.setContent(`<style>
    body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 84px 90px; display: flex; flex-direction: column; justify-content: space-between; background: #0c1613; color: #e9f0ec; font-family: Arial, sans-serif; }
    svg { fill: none; stroke: #8db4f5; stroke-width: 3; stroke-linecap: round; }
    h1 { margin: 30px 0 0; font-size: 92px; line-height: 1.05; } p { margin: 0; font-size: 40px; line-height: 1.3; color: #c2cfc8; } small { font-size: 26px; color: #97a79f; }
    </style><div><svg viewBox="0 0 40 24" width="170" height="102"><path d="M1 17h11M28 17h11M12 17 25 7"/></svg><h1>${t.siteName}</h1></div><p>${t.fullTitle}</p><small>${t.independence.split('.')[0] ?? ''}.</small>`);
  await page.screenshot({ path: join(root, `public/og/${lang}.png`) });
}
await browser.close();
