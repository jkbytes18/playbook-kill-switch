import { expect, test } from '@playwright/test';

test('DES-5 the page works by keyboard', async ({ page, browserName }, info) => {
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
  const expected = info.project.name === 'chromium'
    ? ['skip', 'wordmark', 'A', 'A', 'share', 'search-link', 'lang-item', 'button alarm', 'SUMMARY']
    : ['skip', 'wordmark', 'lang-item', 'SUMMARY'];
  const order: string[] = [];
  for (let i = 0; i < expected.length; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName || ''));
  }
  expect(order).toEqual(expected);
  await page.keyboard.press('Enter');
  await expect(page.locator('.menu nav')).toBeVisible();
  // Focus goes round inside the open menu, and Escape gives it back to the button.
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('.menu nav'))).toBe(true);
  await page.keyboard.press('Tab');
  await expect(page.locator('.menu summary')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.menu nav')).toBeHidden();
  await expect(page.locator('.menu summary')).toBeFocused();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 2; i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/reportar');
});
