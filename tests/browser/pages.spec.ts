import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { builtPages } from '../pages.ts';

const independence = { pt: /^Recurso independente de apoio à comunidade de CSIRTs\. Não é um sítio oficial do Governo, do CSIRT Nacional nem do Banco de Moçambique\.$/, en: /^Independent resource supporting the CSIRT community\. Not an official site of the Government, the National CSIRT or Banco de Moçambique\.$/ };

for (const { path, lang } of [...builtPages, { path: '/nao-existe', lang: 'pt' as const }]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`DES-4 DES-5 ${path} ${colorScheme}: loads, fits and passes axe`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'pt' ? 'pt-MZ' : 'en');
      await expect(page.locator('.independence')).toHaveText(independence[lang]);
      // One dark design, whatever the device prefers.
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(3, 8, 11)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      // axe cannot measure contrast over artwork or gradients, so they are taken away first. Contrast over the light pools is checked in tests/unit/pages.spec.ts.
      await page.evaluate(() => {
        document.body.style.backgroundImage = 'none';
        for (const art of document.querySelectorAll<HTMLElement>('.art, .banner > picture')) art.hidden = true;
      });
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
      const violations = async (axe: AxeBuilder) => (await axe.withTags(tags).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      const whole = new AxeBuilder({ page });
      // Phones open the maps as a tree. axe compares the name of a row with the text of its whole branch; what WCAG 2.5.3 asks is checked in maps.spec.ts, MAP-51.
      if (await page.locator('#mm[data-view="list"]').count()) whole.disableRules(['label-content-name-mismatch']);
      expect(await violations(whole)).toEqual([]);
      // The open menu covers part of the page, so it is checked on its own.
      await page.locator('.menu summary').click();
      expect(await violations(new AxeBuilder({ page }).include('.site-header'))).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('DES-5 buttons and header controls are large enough to touch', async ({ page }) => {
  await page.goto('/');
  for (const el of await page.locator('.button, .lang-item, .search-link, summary, .wordmark').filter({ visible: true }).all()) {
    expect((await el.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
});

test.describe('LANG-1 with an English browser', () => {
  test.use({ locale: 'en-GB' });
  test('the site still opens in Portuguese', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toHaveText('Conter o ataque em minutos');
  });
});

test('LANG-2 the switch keeps the page and the section', async ({ page }) => {
  await page.goto('/#preparar');
  await page.locator('#lang-switch').click();
  await expect(page).toHaveURL('/en/#preparar');
  await expect(page.locator('#preparar')).toBeInViewport();
  await page.goto('/en/emergency');
  await page.locator('#lang-switch').click();
  await expect(page).toHaveURL('/emergencia');
});

for (const lang of ['pt', 'en'] as const) test(`NAV-2 both main actions work from every page (${lang})`, async ({ page }, info) => {
  const phone = info.project.name !== 'chromium';
  const [share, emergency] = lang === 'pt' ? ['/reportar', '/emergencia'] : ['/en/share-alert', '/en/emergency'];
  for (const { path } of builtPages.filter((p) => p.lang === lang)) {
    await page.goto(path);
    if (phone) {
      // Phones: the red strip is always in view, and sharing is at the top of the menu.
      await page.locator('.menu summary').click();
      await expect(page.locator(`.menu-top a[href="${share}"]`)).toBeInViewport();
      await expect(page.locator('.menu-end .alarm')).toBeInViewport();
      await page.keyboard.press('Escape');
      if (path === emergency) { await expect(page.locator('.strip')).toBeHidden(); continue; }
      await page.locator('.strip').click();
    } else {
      await expect(page.locator('.header-links .share')).toBeVisible();
      await expect(page.locator('.header-links .share')).toHaveAttribute('href', share);
      await page.locator('.header-row > .alarm').click();
    }
    await expect(page).toHaveURL(emergency);
  }
});

for (const width of [320, 360, 390, 412, 768]) for (const lang of ['pt', 'en'] as const) test(`TST-6 no page scrolls sideways at ${width} px (${lang})`, async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'sets its own widths');
  await page.setViewportSize({ width, height: 800 });
  const wide: string[] = [];
  for (const { path } of builtPages.filter((p) => p.lang === lang)) {
    await page.goto(path);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wide.push(path);
  }
  expect(wide).toEqual([]);
});

test('TST-6 the first words and the main button fit on a small phone', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium-360', 'phones only');
  await page.setViewportSize({ width: 360, height: 640 });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const box = await page.locator('.hero .primary').boundingBox();
    expect((box?.y ?? 999) + (box?.height ?? 0), path).toBeLessThanOrEqual(640);
  }
});

test('every page is finished', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name=robots]')).toHaveCount(0);
  await expect(page.locator('.label-inPreparation')).toHaveCount(0);
  await page.goto('/emergencia');
  await expect(page.getByText('Página em preparação')).toHaveCount(0);
});
