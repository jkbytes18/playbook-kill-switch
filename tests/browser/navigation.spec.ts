import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { results } from '../../src/data/exercises.ts';
import { site } from '../../src/data/site.ts';
import { builtPages } from '../pages.ts';

for (const { path, query, hit, none } of [
  { path: '/pesquisa', query: 'accao', hit: /acção/i, none: 'Sem resultados' },
  { path: '/en/search', query: 'shutdown', hit: /shutdown/i, none: 'No results' },
]) {
  test(`NAV-1 ${path}: finds pages and sections, and keeps what is typed on the page`, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto(path, { waitUntil: 'networkidle' });
    const before = requests.length;
    await page.locator('#q').fill(query);
    await expect(page.locator('#q-results li').first()).toBeVisible();
    await expect(page.locator('#q-results mark').first()).toHaveText(hit);
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
    for (const href of await page.locator('#q-results a').evaluateAll((l) => l.map((a) => a.getAttribute('href')))) expect(href?.startsWith('/en')).toBe(path.startsWith('/en'));
    await page.locator('#q').fill('<img src=x onerror=alert(1)>zzz');
    await expect(page.locator('#q-state')).toContainText(none);
    await expect(page.locator('main img')).toHaveCount(0);
    expect(requests.length).toBe(before);
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(path);
    await page.locator('#q').fill('swift');
    await page.locator('#q-results a').first().click();
    await expect(page.locator('h1')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#q')).toHaveValue('');
  });
}

test('NAV-3 every page can be copied, shared and printed, with its public address only', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    const w = window as unknown as { printed: number; shared: ShareData[] };
    w.printed = 0; w.shared = [];
    window.print = () => { w.printed++; };
    Object.defineProperty(navigator, 'share', { configurable: true, value: (d: ShareData) => { w.shared.push(d); return Promise.resolve(); } });
  });
  // Text that someone else put in the address must not be passed on.
  await page.goto('/kill-switch/niveis?x=ZQX#n2');
  const link = new URL((await page.locator('#page-tools a').getAttribute('href')) ?? '');
  expect([link.origin, link.searchParams.get('text')]).toEqual(['https://wa.me', `Níveis N1 a N5\n${site.origin}/kill-switch/niveis`]);
  await page.locator('[data-tool=copy]').click();
  await expect(page.locator('#toast')).toHaveText('Ligação copiada.');
  if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${site.origin}/kill-switch/niveis`);
  await page.locator('[data-tool=print]').click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  const button = page.locator('main section .section-share').first();
  const section = await button.evaluate((b) => b.closest('section')?.id);
  await button.click();
  const coarse = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  const shared = await page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared);
  if (coarse) expect(shared[0]?.url).toBe(`${site.origin}/kill-switch/niveis#${section}`);
  else if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${site.origin}/kill-switch/niveis#${section}`);
});

test('REP-4 the alert tool has no second way to share', async ({ page }) => {
  await page.goto('/reportar');
  await expect(page.locator('#page-tools, .section-share')).toHaveCount(0);
});

test('NAV-7 previous and next lead through every page and card', async ({ request }) => {
  const walk = async (start: string) => {
    const seen = [start];
    for (let path: string | undefined = start; path;) {
      const html = await (await request.get(path)).text();
      path = /<a class="next" href="([^"]+)" rel="next"/.exec(html)?.[1];
      if (path) { expect(seen).not.toContain(path); seen.push(path); }
    }
    return seen;
  };
  for (const lang of ['pt', 'en'] as const) {
    const own = builtPages.filter((p) => p.lang === lang);
    const pages = own.filter((p) => !p.id.startsWith('card ') && !['home', 'shareAlert', 'search'].includes(p.id)).map((p) => p.path);
    const cards = own.filter((p) => p.id.startsWith('card ')).map((p) => p.path);
    expect(await walk(pages[0] ?? '')).toEqual(pages);
    expect(await walk(cards[0] ?? '')).toEqual(cards);
  }
});

test('NAV-5 link previews have a title, a text and an image', async ({ page, request }) => {
  for (const [path, lang] of [['/notificacoes', 'pt'], ['/en/notifications', 'en']] as const) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.locator('h1').innerText());
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${site.origin}/og/${lang}.png`);
    const image = await request.get(`/og/${lang}.png`);
    expect([image.headers()['content-type'], image.headers()['cross-origin-resource-policy']]).toEqual(['image/png', 'cross-origin']);
    const png = await image.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  }
});

test('PB-8 the self-assessment adds up, says nothing too early, and forgets', async ({ page }) => {
  const requests: string[] = [];
  await page.goto('/implementar', { waitUntil: 'networkidle' });
  page.on('request', (r) => requests.push(r.url()));
  const visible = page.locator('[data-from]:visible');
  const questions = page.locator('[data-question]');
  const total = await questions.count();
  expect(total).toBe(12);
  for (const [points, expected] of [[0, 0], [1, 1], [2, 3]] as const) {
    for (let i = 0; i < total; i++) {
      if (points === 0) await expect(visible).toHaveCount(0);
      await questions.nth(i).locator(`input[value="${points}"]`).check();
    }
    await expect(page.locator('#q-points')).toHaveText(String(points * total));
    await expect(visible).toHaveCount(1);
    await expect(visible).toContainText(results[expected]?.name.pt ?? '-');
  }
  expect(requests).toEqual([]);
  await page.reload();
  await expect(page.locator('#q-points')).toHaveText('0');
  await expect(page.locator('#assessment input:checked')).toHaveCount(0);
});

test('the emergency page keeps the cards and the notifications one tap away', async ({ page }, info) => {
  await page.goto('/emergencia');
  const bar = page.locator('.emergency-bar');
  // It stays in view on phones only. On a wide screen it would cover other buttons.
  if (info.project.name !== 'chromium') {
    await expect(bar).toBeInViewport({ ratio: 0.99 });
    await page.evaluate(() => { scrollTo(0, 900); });
    await expect(bar).toBeInViewport({ ratio: 0.99 });
  }
  await expect(page.locator('.large-steps > section:first-child ol > li')).toHaveCount(6);
  await expect(page.locator('#passos')).toContainText('15 minutos');
  await bar.locator('a').first().click();
  await expect(page).toHaveURL('/kill-switch#fichas');
});

test('NAV-4 printing leaves out what only works on a screen', async ({ page }) => {
  await page.goto('/emergencia');
  await page.emulateMedia({ media: 'print' });
  for (const s of ['.page-tools', '.emergency-bar', '.around', '.search-link', '.strip', '.menu', '.section-share', '.breadcrumbs']) await expect(page.locator(s).first(), s).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
});

test('DES-5 the contents list is a sheet on phones and a column on computers', async ({ page }) => {
  await page.goto('/notificacoes');
  const button = page.locator('.toc-button'), list = page.locator('#toc-list'), link = list.locator('a').nth(2);
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await expect(list).toBeHidden();
    await button.click();
    await expect(list).toBeVisible();
    const small = await list.locator('a').evaluateAll((all) => all.filter((a) => a.getBoundingClientRect().height < 43.5).length);
    expect(small).toBe(0);
    await link.click();
    await expect(list).toBeHidden();
  } else {
    await expect(button).toBeHidden();
    await expect(list).toBeVisible();
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
  }
  // The heading is not covered by the bars on top.
  const id = new URL(page.url()).hash.slice(1);
  await expect.poll(() => page.evaluate((at) => {
    const box = document.getElementById(at)?.querySelector('h2')?.getBoundingClientRect();
    return box ? document.elementFromPoint(box.left + 10, box.top + box.height / 2)?.closest('h2') !== null : false;
  }, id)).toBe(true);
});

test('DES-5 long entries fold on phones and are always open on wider screens', async ({ page, browserName }) => {
  await page.goto('/en/notifications');
  const fold = page.locator('.fold').first(), inside = fold.locator('dd').first();
  if ((page.viewportSize()?.width ?? 0) < 768) {
    await expect(inside).toBeHidden();
    await fold.locator('summary').click();
    await expect(inside).toBeVisible();
  } else if (browserName === 'chromium') {
    await expect(fold.locator('summary')).toBeHidden();
    await expect(inside).toBeVisible();
  }
});

test('TEC-7 parts that need a script keep their place, unseen until they work, and are gone without scripts', async ({ browser, baseURL, page }) => {
  await page.route('**/*.js', (r) => r.abort());
  for (const [path, part] of [['/reportar', '#alert-tool'], ['/pesquisa', '#site-search']] as const) {
    await page.goto(path);
    await expect(page.locator(part), 'nobody sees a form that does not work').toBeHidden();
    expect(await page.locator(part).evaluate((e) => e.getBoundingClientRect().height), path).toBeGreaterThan(60);
  }
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? '' });
  const plain = await context.newPage();
  for (const [path, part] of [['/reportar', '#alert-tool'], ['/pesquisa', '#site-search'], ['/kill-switch/registos/externos', '#filters']] as const) {
    await plain.goto(path);
    expect(await plain.locator(part).evaluate((e) => getComputedStyle(e).display), path).toBe('none');
  }
  await context.close();
});
