// Draws the link preview images (NAV-5) and the icons for tabs and home screens. Run by hand when the name or colours change.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { strings } from '../../src/i18n/index.ts';
import { root } from '../lib/files.ts';
import { out, token } from './lib.ts';

// The mark: a switch that is open. The same line as beside the name in the header, thicker so that it stays clear at 16 px.
const mark = (size: number, radius: number, inset = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}"><rect width="32" height="32" rx="${radius}" fill="${token('surface')}"/><g transform="translate(16 16) scale(${1 - inset}) translate(-16 -16)" fill="none" stroke-linecap="round" stroke-width="3.6"><path d="M4 20.5h7M21 20.5h7" stroke="${token('text')}"/><path d="M11 20.5 21 9.5" stroke="${token('accent')}"/></g></svg>`;
writeFileSync(join(root, 'public/icon.svg'), `${mark(32, 6).replace(/ width="32" height="32">/, '>')}\n`);
for (const [name, size, inset] of [['apple-touch-icon', 180, 0.12], ['icon-192', 192, 0.18], ['icon-512', 512, 0.18]] as const) {
  // Square: the phone cuts its own shape.
  writeFileSync(join(out, `${name}.png`), await sharp(Buffer.from(mark(size, 0, inset))).png({ compressionLevel: 9, palette: true }).toBuffer());
}

const title = (lang: string) => /^title: (.*)$/m.exec(readFileSync(join(root, 'src/content', lang, 'home.mdx'), 'utf8'))?.[1] ?? '';
/** One line: the title of the home page. */
const line = { pt: title('pt'), en: title('en') };
mkdirSync(join(root, 'public/og'), { recursive: true });
const font = readFileSync(join(root, 'node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2')).toString('base64');
const wave = readFileSync(join(out, 'wave-hero.svg')).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, javaScriptEnabled: false, offline: true });
for (const lang of ['pt', 'en'] as const) {
  const t = strings(lang);
  // Chat apps may cut a square out of the middle, so everything that matters is inside it.
  await page.setContent(`<style>
    @font-face { font-family: Jost; font-weight: 100 900; src: url(data:font/woff2;base64,${font}) }
    body { margin: 0; width: 1200px; height: 630px; display: grid; place-content: center; justify-items: center; text-align: center; background: radial-gradient(closest-side at 100% 0, ${token('glow')}, transparent), url(data:image/svg+xml;base64,${wave}) center / cover, ${token('bg')}; color: ${token('text')}; font-family: Jost; }
    svg { fill: none; stroke: ${token('accent')}; stroke-width: 3; stroke-linecap: round; }
    h1 { width: 580px; margin: 26px 0 18px; font-size: 104px; font-weight: 600; line-height: 1; } p { width: 540px; margin: 0; font-size: 39px; line-height: 1.25; color: ${token('text-muted')}; }
    </style><svg viewBox="0 0 40 24" width="150" height="90"><path d="M1 17h11M28 17h11M12 17 25 7"/></svg><h1>${t.siteName}</h1><p>${line[lang]}</p>`);
  await page.evaluate('document.fonts.ready').catch(() => undefined);
  const png = await sharp(await page.screenshot()).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();
  if (png.length > 300 * 1024) throw new Error(`og/${lang}.png is over 300 KB`);
  writeFileSync(join(root, `public/og/${lang}.png`), png);
  console.log(`og/${lang}.png: ${Math.round(png.length / 1024)} KB`);
}
await browser.close();
