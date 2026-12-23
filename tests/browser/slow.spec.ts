import { expect, test } from '@playwright/test';

test('TEC-7 the home page is usable within 5 seconds on slow 3G', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'chromium-360', 'needs the Chromium network controls');
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  // The "Slow 3G" values of Chrome's developer tools
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  const start = Date.now();
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('.site-header .alarm')).toBeVisible();
  await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
  const seconds = (Date.now() - start) / 1000;
  console.log(`slow 3G: ${seconds.toFixed(1)} s`);
  expect(seconds).toBeLessThan(5);
});
