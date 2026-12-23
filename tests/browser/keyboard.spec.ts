import { expect, test } from '@playwright/test';

test('DES-5 the page works by keyboard', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to links when the user turns that setting on');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await expect(page.locator('.skip')).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.hero .primary')).toBeFocused();
  expect(await page.locator('.hero .primary').evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid');

  await page.goto('/');
  const order: string[] = [];
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName || ''));
  }
  expect(order).toEqual(['skip', 'wordmark', 'button alarm', 'button share', 'search-link', 'lang-item', 'SUMMARY']);
  await page.keyboard.press('Enter');
  await expect(page.locator('.menu nav')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/emergencia');
});
