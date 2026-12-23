import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { headersFor, withoutUpgrade } from '../../scripts/lib/secure-server.ts';
import { textFieldNames, textFields } from '../../src/tools/reportar/alert.ts';

interface Spy { calls: string[]; drawn: string[]; shared: { name: string; type: string; bytes: number[]; keys: string[] }[]; hit?: number }

/** Records every way out of the page, stands in for the share menu, and keeps the text drawn in the image. */
const spy = async (page: Page) => {
  await page.addInitScript(() => {
    const w = window as unknown as { spy: Spy };
    w.spy = { calls: [], drawn: [], shared: [] };
    const watch = (owner: object, name: string) => {
      const real = (owner as Record<string, unknown>)[name];
      if (typeof real !== 'function') return;
      Object.defineProperty(owner, name, { configurable: true, value(this: unknown, ...args: unknown[]) {
        w.spy.calls.push(`${name} ${args.map(String).join(' ').slice(0, 200)}`);
        return (real as (...a: unknown[]) => unknown).apply(this, args);
      } });
    };
    for (const [owner, names] of [
      [Storage.prototype, ['setItem']], [IDBFactory.prototype, ['open']], [CacheStorage.prototype, ['open']], [Navigator.prototype, ['sendBeacon']],
      [XMLHttpRequest.prototype, ['open', 'send']], [History.prototype, ['pushState', 'replaceState']], [HTMLFormElement.prototype, ['submit', 'requestSubmit']],
      [window, ['fetch', 'open', 'postMessage']], [console, ['log', 'info', 'warn', 'error', 'debug']],
    ] as [object, string[]][]) for (const n of names) watch(owner, n);
    const cookie = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    if (cookie) Object.defineProperty(Document.prototype, 'cookie', { ...cookie, set(v: string) { w.spy.calls.push(`cookie ${v}`); } });
    const draw = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { w.spy.drawn.push(t); draw.call(this, t, x, y); };
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (data: ShareData) => {
      for (const f of data.files ?? []) w.spy.shared.push({ name: f.name, type: f.type, bytes: [...new Uint8Array(await f.arrayBuffer())], keys: Object.keys(data) });
    } });
  });
};
const spied = (page: Page) => page.evaluate(() => (window as unknown as { spy: Spy }).spy);
const stored = (page: Page) => page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length, (await caches.keys()).length, String(Reflect.get(document, 'cookie')).length, (await navigator.serviceWorker.getRegistrations()).length]);
/** Every value and all text on the page, to search for what was typed. */
const everything = (page: Page) => page.evaluate(() => [new XMLSerializer().serializeToString(document), ...[...document.querySelectorAll<HTMLInputElement>('input, textarea, select')].map((e) => e.value)].join('\n'));

const marker = 'ZQXMARCA';
const fillAll = async (page: Page) => {
  for (const f of textFieldNames) await page.locator(`#a-${f}`).fill(`${marker}${f}`);
  await page.locator('#a-type').selectOption({ index: 2 });
  await page.locator('#a-interface').selectOption('atm');
  await page.locator('#a-level').selectOption('N2');
  await page.locator('#a-drill').check();
};
const expectBlank = async (page: Page) => {
  await expect(page.locator('#alert-tool')).toBeVisible();
  for (const f of textFieldNames) await expect(page.locator(`#a-${f}`)).toHaveValue('');
  for (const id of ['type', 'interface', 'endpoint', 'level', 'activated']) await expect(page.locator(`#a-${id}`)).toHaveValue('');
  await expect(page.locator('#a-drill')).not.toBeChecked();
  expect(await everything(page)).not.toContain(marker);
};

for (const path of ['/reportar', '/en/share-alert']) {
  test(`TST-4 REP-7 ${path}: sharing an alert sends and stores nothing, and leaving clears it`, async ({ page, context, browserName, baseURL }) => {
    await spy(page);
    const requests: string[] = [];
    const logs: string[] = [];
    context.on('request', (r) => requests.push(`${r.url()} ${r.postData() ?? ''}`));
    page.on('websocket', (s) => requests.push(s.url()));
    page.on('console', (m) => logs.push(m.text()));
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(path, { waitUntil: 'networkidle' });
    const loaded = requests.length;
    expect(loaded).toBeGreaterThan(2);
    const steps = await page.evaluate(() => history.length);

    await fillAll(page);
    await expect(page.locator('#a-text')).toContainText(`${marker}institution`);
    // Straight after the last key, as a hurried user would.
    await page.locator('#a-share').click();
    await expect.poll(async () => (await spied(page)).shared.length).toBe(1);
    await page.locator('#a-copy').click();
    await expect(page.locator('#a-message')).not.toBeEmpty();
    if (browserName === 'chromium') expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r', '')).toBe(await page.locator('#a-text').textContent());
    const download = page.waitForEvent('download');
    await page.locator('#a-save').click();
    const saved = await download;
    expect(saved.suggestedFilename()).toMatch(/^alert(?:a)?\.png$/);

    // The image is the only thing shared, under a neutral name, with nothing written in the file besides the picture.
    const [file] = (await spied(page)).shared;
    if (!file) throw new Error('nothing was shared');
    expect(file.keys).toEqual(['files']);
    expect(file.name).toMatch(/^alert(?:a)?\.png$/);
    for (const png of [Buffer.from(file.bytes), readFileSync(await saved.path())]) {
      expect(png.subarray(1, 4).toString()).toBe('PNG');
      const chunks = new Set<string>();
      for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
        const name = png.toString('latin1', at + 4, at + 8);
        // WebKit adds one block of details. It may hold only the colour space, width and height, nothing about the device.
        if (name === 'eXIf') {
          const size = png.readUInt32BE(at);
          const exif = png.toString('hex', at + 8, at + 8 + size);
          expect(exif.replace(/(a002000400000001|a003000400000001).{8}/g, '$1')).toBe('4d4d002a000000080001876900040000000100' + '00001a000000000003a00100030000000100010000' + 'a002000400000001' + 'a003000400000001' + '00000000');
        } else chunks.add(name);
      }
      for (const c of chunks) expect(['IHDR', 'sRGB', 'gAMA', 'cHRM', 'cICP', 'iCCP', 'pHYs', 'sBIT', 'IDAT', 'IEND']).toContain(c);
      expect(png.includes(marker)).toBe(false);
    }

    // Nothing was requested after the page loaded, apart from the image in memory.
    expect(requests.slice(loaded).filter((r) => !r.startsWith('blob:'))).toEqual([]);
    expect(requests.join()).not.toContain(marker);
    expect(logs.join()).not.toContain(marker);
    expect((await spied(page)).calls).toEqual([]);
    expect(await stored(page)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(await context.storageState()).toEqual({ cookies: [], origins: [] });
    expect(page.url()).toBe(`${baseURL}${path}`);
    expect(await page.evaluate(() => [history.length, history.state as unknown, window.name])).toEqual([steps, null, '']);

    await page.reload();
    await expectBlank(page);
    await fillAll(page);
    await page.goto('/404-teste');
    await page.goBack();
    await expectBlank(page);
    await fillAll(page);
    // What a browser does when it keeps the page in memory instead of closing it.
    await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); });
    await expectBlank(page);
    const again = await context.newPage();
    await again.goto(path);
    await expectBlank(again);
    expect(await stored(again)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(requests.join()).not.toContain(marker);
  });
}

test('TST-4 control: the same recorder does catch a leak', async ({ page }) => {
  await spy(page);
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/privacidade');
  await page.evaluate((s) => {
    localStorage.setItem('a', s);
    history.replaceState(null, '', `?a=${s}`);
    return fetch(`/robots.txt?a=${s}`).then(() => undefined);
  }, marker);
  expect((await spied(page)).calls.map((c) => c.split(' ')[0]).slice(-3)).toEqual(['setItem', 'replaceState', 'fetch']);
  expect((await stored(page))[0]).toBe(1);
  expect(requests.join()).toContain(marker);
  await page.evaluate(() => { localStorage.clear(); });
});

const attacks = [
  '<script>window.spy.hit = 1</script>', '<img src=x onerror="window.spy.hit = 1">', '"><svg onload=window.spy.hit=1>', "'-window.spy.hit=1-'", '${window.spy.hit=1}{{window.spy.hit=1}}',
  'javascript:window.spy.hit=1', '__proto__', 'https://evil.example/?a=b', 'a\u202Eexe.gpj\u200B\u2066', 'ht\u200Btps://evil.example', '%0a%0d*x*', '\u0000\u0007\u001b[31m', '=1+1',
];
test('TST-3 attacks typed in every field stay harmless text, in the page, the image and the message', async ({ page }) => {
  await spy(page);
  const dialogs: string[] = [];
  page.on('dialog', (d) => { dialogs.push(d.message()); void d.dismiss(); });
  await page.goto('/reportar');
  await page.locator('#a-type').selectOption({ index: 1 });
  const tags = () => page.evaluate(() => document.querySelectorAll('*:not(#a-message *)').length);
  const before = await tags();
  for (const attack of attacks) {
    await page.evaluate(([names, value]) => {
      const s = (window as unknown as { spy: Spy }).spy;
      s.drawn = [];
      for (const n of names) {
        const e = document.querySelector<HTMLInputElement>(`#a-${n}`);
        if (e) { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); }
      }
    }, [textFieldNames, attack] as const);
    const { drawn, hit } = await spied(page);
    const said = (await page.locator('#a-text').textContent()) ?? '';
    for (const out of [drawn.join('\n'), said.replace(/\uFE0F/g, '')]) {
      expect(out.length).toBeGreaterThan(50);
      expect(out, attack).not.toMatch(/(?!\n)[\p{Cc}\p{Cf}]/u);
      expect(out, attack).not.toMatch(/https?:|javascript:|evil\.example/i);
    }
    expect(hit, attack).toBeUndefined();
    expect(await tags(), attack).toBe(before);
  }
  expect(dialogs).toEqual([]);
  expect((await spied(page)).calls).toEqual([]);
});

test('TST-3 oversized input neither breaks the image nor freezes the page', async ({ page }) => {
  await spy(page);
  await page.goto('/reportar');
  // Typing and pasting stop at the limit of the field.
  await page.locator('#a-iocs').focus();
  await page.keyboard.insertText('x\n'.repeat(20_000));
  expect((await page.locator('#a-iocs').inputValue()).length).toBeLessThanOrEqual(textFields.iocs.max);
  await page.locator('#a-type').selectOption({ index: 1 });
  // A script can go past that limit, so the tool must hold by itself.
  for (const filler of ['W', 'a.', '1 ', '\n', '\u0301', 'http://', '😀', '1:', 'a@']) {
    const ms = await page.evaluate(([names, value]) => {
      const start = performance.now();
      for (const n of names) {
        const e = document.querySelector<HTMLInputElement>(`#a-${n}`);
        if (e) e.value = `x${value.repeat(1_000)}`;
      }
      document.querySelector('#a-institution')?.dispatchEvent(new Event('input', { bubbles: true }));
      return performance.now() - start;
    }, [textFieldNames, filler] as const);
    expect(ms, filler).toBeLessThan(2000);
    const size = await page.locator('#a-canvas').evaluate((c) => (c as HTMLCanvasElement).width * (c as HTMLCanvasElement).height);
    expect(size, filler).toBeLessThan(16_000_000);
    expect((await page.locator('#a-text').textContent())?.length).toBeLessThan(12_000);
  }
  for (const f of textFieldNames) await page.locator(`#a-${f}`).fill('W'.repeat(textFields[f].max));
  await page.locator('#a-share').click();
  await expect.poll(async () => (await spied(page)).shared[0]?.bytes.length ?? 0).toBeGreaterThan(10_000);
});

test('SEC-1 TST-3 nothing in the address reaches the form', async ({ page }) => {
  await page.goto('/reportar');
  const state = () => page.evaluate(() => {
    const copy = document.body.cloneNode(true) as HTMLElement;
    copy.querySelector('#a-text')?.remove();
    return new XMLSerializer().serializeToString(copy);
  });
  await expect(page.locator('#alert-tool')).toBeVisible();
  const expected = await state();
  for (const attack of [`?institution=${marker}&a-institution=${marker}`, `#a-what=${marker}`, `#${marker}`, '?q=<script>alert(1)</script>', '#<img src=x onerror=alert(1)>', '?__proto__[a]=1', '?lang=en&tlp=TLP:CLEAR']) {
    await page.goto('about:blank');
    await page.goto(`/reportar${attack}`);
    await expect(page.locator('#alert-tool')).toBeVisible();
    expect(await state(), attack).toBe(expected);
    await expectBlank(page);
  }
});

test('REP-7 the page blocks connections by itself, even if the host sends the general policy', async ({ page, browserName }) => {
  const general = new Map(headersFor('/')).get('Content-Security-Policy') ?? '';
  expect(general).toContain("connect-src 'self'");
  await page.route('**/reportar', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': browserName === 'webkit' ? withoutUpgrade(general) : general } });
  });
  const tries = () => page.evaluate(async () => {
    const image = await new Promise((done) => {
      const i = document.createElement('img');
      i.onload = () => { done(true); };
      i.onerror = () => { done(false); };
      i.src = '/icon.svg';
    });
    return [await fetch('/robots.txt').then(() => true, () => false), image];
  });
  await page.goto('/reportar');
  expect(await tries()).toEqual([false, false]);
  // The same attempts work on an ordinary page, so the test really measures the policy.
  await page.goto('/privacidade');
  expect(await tries()).toEqual([true, true]);
});
