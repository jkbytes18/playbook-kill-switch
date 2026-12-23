import { expect, test } from '@playwright/test';
import { cards } from '../../src/data/cards.ts';

test('KS-1 KS-3 the overview links to every card', async ({ page }) => {
  await page.goto('/kill-switch');
  const links = await page.locator('.card-index a').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(links.sort()).toEqual(cards.map((c) => `/kill-switch/fichas/${c.id}`).sort());
});

test('KS-2 KS-4 each answer in the decision list opens its level', async ({ page }) => {
  await page.goto('/kill-switch/decisao');
  for (const level of ['N1', 'N2', 'N3', 'N4', 'N5']) {
    await page.goto('/kill-switch/decisao');
    await page.locator('.method li a', { hasText: level }).click();
    await expect(page).toHaveURL(`/kill-switch/niveis#${level.toLowerCase()}`);
    await expect(page.locator(`#${level.toLowerCase()}`)).toBeInViewport();
  }
});

test('KS-5 the page compares the total with the published breakout time and names the source', async ({ page }) => {
  await page.goto('/en/kill-switch/reduce-time');
  await expect(page.getByRole('img', { name: /20 min, 29 min/ })).toBeVisible();
  await expect(page.locator('#fontes a', { hasText: 'IMF Note' })).toHaveCount(1);
  await expect(page.locator('#etapas .label-proposal')).toBeVisible();
});

test('KS-7 nothing is restored before what it depends on', async ({ page }) => {
  await page.goto('/kill-switch/restaurar');
  const order = await page.locator('.restore a').evaluateAll((all) => all.map((a) => a.getAttribute('href')?.split('#')[1]));
  expect(order).toHaveLength(42);
  expect(order.indexOf('int-002')).toBeLessThan(order.indexOf('int-003'));
  expect(order.indexOf('int-001')).toBeLessThan(order.indexOf('int-008'));
  expect(order.indexOf('int-008')).toBeLessThan(order.indexOf('ext-003'));
});

test('KS-9 both examples show the reporting clocks running', async ({ page }) => {
  await page.goto('/kill-switch/exemplos');
  const first = page.locator('#apis .timeline > li');
  await expect(first.filter({ hasText: '16 min' }).first().locator('.clocks li')).toHaveText([/Incidente.*faltam 23 h 44 min/, /Pagamentos parados.*faltam 15 min/, /Pagamentos parados.*faltam 1 h/]);
  await expect(page.locator('#apis .clocks .sent')).toHaveCount(3);
  await expect(page.locator('#conta-privilegiada .clocks .sent')).toHaveCount(1);
  await expect(page.locator('#conta-privilegiada .clocks .stopped')).toHaveCount(2);
});
