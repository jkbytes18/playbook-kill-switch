import { request as rawRequest } from 'node:http';
import { expect, test } from '@playwright/test';
import { builtPages } from '../pages.ts';

const policy = (csp: string) => new Map(csp.split(';').map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v.join(' ')]));
const paths = [...builtPages.map((p) => p.path), '/nao-existe', '/robots.txt'];

for (const path of paths) {
  test(`SEC-2 SEC-3 headers on ${path}`, async ({ request }) => {
    const res = await request.get(path);
    const h = res.headers();
    const csp = policy(h['content-security-policy'] ?? '');
    expect(csp.get('default-src')).toBe("'none'");
    expect(csp.get('script-src')).toBe("'self'");
    expect(csp.get('style-src')).toBe("'self'");
    // The alert tool may show only the image it makes itself, and connects to nothing.
    const isAlert = /^\/(?:reportar|en\/share-alert)$/.test(path);
    expect(csp.get('img-src')).toBe(isAlert ? 'blob:' : "'self'");
    expect(csp.get('connect-src')).toBe(isAlert ? "'none'" : "'self'");
    for (const d of ['base-uri', 'form-action', 'frame-ancestors', 'object-src']) expect(csp.get(d)).toBe("'none'");
    expect(csp.get('require-trusted-types-for')).toBe("'script'");
    expect(h['content-security-policy']).not.toMatch(/unsafe|\*|https?:|data:/);
    expect(h['strict-transport-security']).toBe('max-age=63072000');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['referrer-policy']).toBe('no-referrer');
    expect(h['cross-origin-opener-policy']).toBe('same-origin');
    expect(h['cross-origin-resource-policy']).toBe('same-origin');
    expect(h['permissions-policy']).toContain('camera=()');
    expect(h['permissions-policy']).toContain('web-share=(self)');
    expect(h['set-cookie']).toBeUndefined();
  });
}

test('REP-7 the alert tool addresses have the stricter policy', async ({ request }) => {
  for (const path of ['/reportar', '/reportar/', '/en/share-alert']) {
    const csp = policy((await request.get(path)).headers()['content-security-policy'] ?? '');
    expect(csp.get('connect-src'), path).toBe("'none'");
    expect(csp.get('img-src'), path).toBe('blob:');
    expect(csp.get('trusted-types'), path).toBe("'none'");
  }
});

test('SEC-2 no violations, outside requests, cookies or storage on any page', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL ?? '')) outside.push(r.url()); });
  await page.addInitScript(() => {
    addEventListener('securitypolicyviolation', (e) => { document.documentElement.dataset['violation'] = e.violatedDirective; });
  });
  for (const path of paths.filter((p) => !p.endsWith('.txt'))) {
    await page.goto(path);
    expect(await page.locator('html').getAttribute('data-violation'), path).toBeNull();
    expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length, (await caches.keys()).length]), path).toEqual([0, 0, 0, 0]);
  }
  expect(await context.cookies()).toEqual([]);
  expect(outside).toEqual([]);
});

test('SEC-2 the browser really blocks injected code', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const w = window as unknown as Record<string, unknown>;
    const script = document.createElement('script');
    let textBlocked = false;
    try { script.text = 'window.hit = 1'; } catch { textBlocked = true; }
    document.body.append(script);
    const link = document.createElement('a');
    try { link.setAttribute('onclick', 'window.hit = 2'); } catch { /* blocked by Trusted Types */ }
    link.click();
    let htmlBlocked = false;
    try { document.createElement('div')['inner' + 'HTML' as 'innerHTML'] = '<img src=x>'; } catch { htmlBlocked = true; }
    const p = document.createElement('p');
    p.setAttribute('style', 'color: rgb(1, 2, 3)');
    document.body.append(p);
    const styled = getComputedStyle(p).color === 'rgb(1, 2, 3)';
    const fetched = await fetch('https://example.org/').then(() => true, () => false);
    return { hit: w['hit'], textBlocked, htmlBlocked, styled, fetched };
  });
  expect(result).toEqual({ hit: undefined, textBlocked: true, htmlBlocked: true, styled: false, fetched: false });
});

test('SEC-2 eval is blocked, and the same test sees it work without the policy', async ({ page }) => {
  // The debugging protocol lifts the eval block while its own code runs, so the attempt is made from a page event.
  const evalWorks = () =>
    page.evaluate(() => new Promise<boolean>((done) => {
      addEventListener('try-eval', () => {
        try { done((globalThis['ev' + 'al' as 'eval'])('1 + 1') === 2); } catch { done(false); }
      }, { once: true });
      setTimeout(() => dispatchEvent(new Event('try-eval')), 50);
    }));
  await page.goto('/');
  expect(await evalWorks()).toBe(false);
  await page.route('http://no-policy.test/', (r) => r.fulfill({ contentType: 'text/html', body: '<p>control</p>' }));
  await page.goto('http://no-policy.test/');
  expect(await evalWorks()).toBe(true);
});

test('SEC-1 nothing from the address reaches the page', async ({ page }) => {
  const clean = async () => page.evaluate(() => {
    // The bar changes between clear and solid when an address scrolls the page. Nothing else may differ.
    const body = document.body.cloneNode(true) as HTMLElement;
    body.querySelector('#site-header')?.classList.remove('is-clear');
    return new XMLSerializer().serializeToString(body);
  });
  await page.goto('/');
  const expected = await clean();
  for (const attack of ['?q=<script>alert(1)</script>', '#<img src=x onerror=alert(1)>', '#"onclick="alert(1)', '?next=https://example.org', '#__proto__', '#conteudo', '#fichas-t']) {
    await page.goto('about:blank');
    await page.goto(`/${attack}`);
    expect(await clean(), attack).toBe(expected);
  }
});

test('SEC-3 the site cannot be framed', async ({ page, baseURL }) => {
  await page.route('http://outside.test/', (r) => r.fulfill({ contentType: 'text/html', body: `<iframe src="${baseURL}/"></iframe>` }));
  await page.goto('http://outside.test/');
  await expect.poll(() => page.frames().length).toBe(2);
  await expect(page.frameLocator('iframe').locator('h1')).toHaveCount(0);
});

const raw = (path: string, method = 'GET') =>
  new Promise<{ status: number; body: string; location: string | undefined }>((done, fail) => {
    rawRequest({ host: '127.0.0.1', port: Number(process.env['TEST_PORT'] ?? 4330), path, method }, (res) => {
      let body = '';
      res.on('data', (d) => (body += d));
      res.on('end', () => done({ status: res.statusCode ?? 0, body, location: res.headers.location }));
    }).on('error', fail).end();
  });

test('TST-5 no files leak, no traversal, no open redirect', async () => {
  for (const path of ['/.git/config', '/package.json', '/vercel.json', '/.neutrality-terms', '/.env', '/src/data/site.ts', '/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/%2e%2e%2fvercel.json', '/_astro/', '/%00', '/%zz', '//example.org', '//example.org/index.html']) {
    const res = await raw(path);
    expect([400, 404], path).toContain(res.status);
    expect(res.body, path).not.toContain('devDependencies');
    expect(res.location, path).toBeUndefined();
  }
  expect((await raw('/', 'POST')).status).toBe(405);
  expect((await raw('/emergencia.html')).location).toBe('/emergencia');
});

test('SEC-3 browsers keep styles and scripts for minutes, so a missing file during a release does not stay missing', async ({ request }) => {
  const style = /\/_astro\/[^"]+\.css/.exec(await (await request.get('/')).text())?.[0] ?? '';
  for (const [path, status] of [[style, 200], ['/_astro/nao-existe.css', 404]] as const) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(status);
    expect(res.headers()['cache-control'], path).toBe('public, max-age=300, must-revalidate');
  }
  expect((await request.get('/')).headers()['cache-control']).toBeUndefined();
});
