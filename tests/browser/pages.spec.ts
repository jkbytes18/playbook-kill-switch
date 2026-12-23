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
      const paper = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(paper).toBe(colorScheme === 'light' ? 'rgb(245, 248, 246)' : 'rgb(12, 22, 19)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
      const violations = async (axe: AxeBuilder) => (await axe.withTags(tags).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(await violations(new AxeBuilder({ page }))).toEqual([]);
      // The open menu covers part of the page, so it is checked on its own.
      await page.locator('.menu summary').click();
      expect(await violations(new AxeBuilder({ page }).include('.site-header'))).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('DES-5 buttons and header controls are large enough to touch', async ({ page }) => {
  await page.goto('/');
  for (const el of await page.locator('.button, .lang-item, summary, .wordmark').all()) {
    expect((await el.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
});

test.describe('LANG-1 with an English browser', () => {
  test.use({ locale: 'en-GB' });
  test('the site still opens in Portuguese', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toHaveText('Cortar o ataque em minutos');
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

for (const lang of ['pt', 'en'] as const) test(`NAV-2 both header buttons work from every page (${lang})`, async ({ page }) => {
  for (const { path } of builtPages.filter((p) => p.lang === lang)) {
    await page.goto(path);
    await expect(page.locator('.site-header .share')).toBeVisible();
    await expect(page.locator('.site-header .share')).toHaveAttribute('href', lang === 'pt' ? '/reportar' : '/en/share-alert');
    await page.locator('.site-header .alarm').click();
    await expect(page).toHaveURL(lang === 'pt' ? '/emergencia' : '/en/emergency');
  }
});

test('unfinished pages say so, and planned pages are not links', async ({ page }) => {
  await page.goto('/emergencia');
  await expect(page.getByRole('note').first()).toHaveText('Página em preparação. Ainda não a use como procedimento.');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await page.goto('/');
  await expect(page.locator('meta[name=robots]')).toHaveCount(0);
  await expect(page.locator('.card:has(.label-inPreparation) a')).toHaveCount(0);
});
