import { expect, test } from '@playwright/test';
import { cards } from '../../src/data/cards.ts';
import { cardPath } from '../../src/i18n/index.ts';

const external = '/kill-switch/registos/externos';

test('REG-6 search ignores accents and case, and filters combine', async ({ page }) => {
  await page.goto(external);
  const rows = page.locator('.register tbody:visible');
  await expect(rows).toHaveCount(26);
  await page.getByLabel('Procurar', { exact: true }).fill('LIQUIDACAO');
  await expect(rows).toHaveCount(1);
  await expect(rows).toHaveAttribute('id', 'ext-020');
  await expect(page.locator('#internet')).toBeHidden();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(rows).toHaveCount(26);
  await expect(page.getByLabel('Procurar', { exact: true })).toBeFocused();
  await page.getByLabel('Zona').selectOption('partner');
  await expect(rows).toHaveCount(9);
  await page.getByLabel('Nível').selectOption('N3');
  await page.getByLabel('Sequência').selectOption('S4');
  await page.getByLabel('Criticidade').selectOption('critical');
  await expect(rows).toHaveCount(2);
  await expect(page.locator('main').getByRole('status')).toHaveText('Interfaces visíveis: 2');
  await page.getByLabel('Procurar', { exact: true }).fill('zzz');
  await expect(page.locator('#f-none')).toBeVisible();
});

test('REG-6 what is typed is not sent, stored, put in the address or kept', async ({ page, context }) => {
  await page.goto(external);
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.getByLabel('Procurar', { exact: true }).fill('segredo-de-teste');
  await page.getByLabel('Procurar', { exact: true }).press('Enter');
  await page.waitForTimeout(200);
  expect(requests).toEqual([]);
  expect(page.url()).not.toContain('segredo');
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + Object.keys(history.state ?? {}).length)).toBe(0);
  expect(await context.cookies()).toEqual([]);
  await page.goto('/');
  await page.goBack();
  await expect(page.getByLabel('Procurar', { exact: true })).toHaveValue('');
  await expect(page.locator('.register tbody:visible')).toHaveCount(26);
});

test('a link to an entry works even when a filter hides it', async ({ page }) => {
  await page.goto('/kill-switch/registos/internos');
  await page.getByLabel('Procurar', { exact: true }).fill('INT-008');
  await expect(page.locator('.register tbody:visible')).toHaveCount(1);
  await page.locator('#int-008 summary').click();
  await page.locator('#int-008 dd a', { hasText: 'INT-001' }).click();
  await expect(page.locator('#int-001')).toBeInViewport();
});

test('REG-5 every full entry is marked as fictional', async ({ page }) => {
  await page.goto(external);
  await expect(page.locator('.register .label-example')).toHaveCount(26);
  await expect(page.getByRole('note').first()).toContainText('Exemplo fictício');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('REG-6 the whole register is still readable', async ({ page }) => {
    await page.goto(external);
    await expect(page.locator('.register tbody:visible')).toHaveCount(26);
    await expect(page.locator('#filters')).toBeHidden();
  });
});

test('SPEC 1 a sample card is three taps or fewer from the home page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Internet e canais digitais' }).click();
  await expect(page).toHaveURL(`${external}#internet`);
  await page.getByRole('link', { name: /^Abrir ficha\s?: APIs de mobile banking$/ }).click();
  await expect(page.locator('h1')).toHaveText('Suspender as APIs de mobile banking');
});

test('LANG-2 the switch keeps the register entry', async ({ page }) => {
  await page.goto(`${external}#ext-003`);
  await page.locator('#lang-switch').click();
  await expect(page).toHaveURL('/en/kill-switch/registers/external#ext-003');
});

test('REG-7 the template downloads', async ({ page }) => {
  await page.goto('/kill-switch/registos');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Descarregar o modelo em Excel' }).click()]);
  expect(download.suggestedFilename()).toBe('registo-de-interfaces-modelo.xlsx');
});

for (const card of cards) {
  for (const lang of ['pt', 'en'] as const) {
    test(`KS-3 the card ${card.id} (${lang}) prints on one A4 page`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium', 'only Chromium can print to PDF');
      await page.goto(cardPath(card.id, lang));
      const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
      expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
    });
  }
}
