import { expect, test } from '@playwright/test';
import { builtPages } from '../pages.ts';

const attacks = ['<img src=x onerror=alert(1)>', '"><script>alert(1)</script>', 'javascript:alert(1)', '__proto__[x]=1', 'constructor.prototype.x=1', '{{7*7}}${7*7}', '\u202Egpj.exe\u200B', '(a+)+$', '\\', '[', '%00', '%E0%A4%A'];

for (const { path } of builtPages) {
  test(`TST-3 ${path}: a hostile address changes nothing`, async ({ page }) => {
    let dialogs = 0;
    const errors: string[] = [];
    page.on('dialog', (d) => { dialogs++; void d.dismiss(); });
    page.on('pageerror', (e) => errors.push(e.message));
    const text = () => page.evaluate(() => document.querySelector('main')?.textContent.replace(/\d\d:\d\d|\d{4}-\d\d-\d\d/g, ''));
    await page.goto(path, { waitUntil: 'networkidle' });
    const expected = await text();
    const payload = attacks.join(' ');
    await page.goto(`${path}?q=${encodeURIComponent(payload)}&__proto__[x]=1&next=//example.org&lang=<svg/onload=alert(1)>#${encodeURIComponent(payload)}`, { waitUntil: 'networkidle' });
    expect(await text()).toBe(expected);
    expect(new URL(page.url()).pathname).toBe(path);
    expect(await page.evaluate(() => ({}) as Record<string, unknown>).then((o) => o['x'])).toBeUndefined();
    expect(await page.locator('a[href*="onload"], a[href*="onerror"], a[href*="example.org"], a[href^="javascript"]').count()).toBe(0);
    expect(dialogs).toBe(0);
    expect(errors).toEqual([]);
  });
}

for (const path of ['/pesquisa', '/en/search']) {
  test(`TST-3 ${path}: hostile and oversized searches stay text and stay fast`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path, { waitUntil: 'networkidle' });
    const elements = () => page.locator('#q-results :not(li, a, span, p, mark)').count();
    for (const a of [...attacks, 'a '.repeat(5000), 'a'.repeat(20000), 'ação'.repeat(3000)]) {
      const ms = await page.evaluate((v) => {
        const q = document.querySelector<HTMLInputElement>('#q');
        if (!q) throw new Error('no search box');
        q.value = v;
        const from = performance.now();
        q.dispatchEvent(new Event('input', { bubbles: true }));
        return performance.now() - from;
      }, a);
      expect(ms, a.slice(0, 30)).toBeLessThan(1000);
      expect(await elements(), a.slice(0, 30)).toBe(0);
    }
    expect(errors).toEqual([]);
  });

  test(`TST-3 ${path}: even a tampered index cannot add a link to elsewhere or code`, async ({ page }) => {
    const bad = ['javascript:alert(1)', '//example.org', 'https://example.org/', '/\\example.org', '/%2f/example.org', '/x?next=//example.org'];
    await page.route('**/search/*.json', (r) => r.fulfill({ json: bad.map((b) => [b, 'swift <img src=x onerror=alert(1)>', '<b>x</b>', 'swift <script>alert(1)</script>']) }));
    await page.goto(path);
    await page.locator('#q').fill('swift');
    await expect(page.locator('#q-results a')).toHaveCount(bad.length);
    expect(await page.locator('#q-results a').evaluateAll((l) => l.map((a) => a.getAttribute('href')))).toEqual(bad.map(() => '/'));
    expect(await page.locator('#q-results :is(img, script, b)').count()).toBe(0);
  });
}
