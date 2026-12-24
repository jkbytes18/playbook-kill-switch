import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo, Server } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test as base, type Page } from '@playwright/test';
import { workerSource } from '../../scripts/lib/offline.ts';
import { createSecureServer } from '../../scripts/lib/secure-server.ts';
import { textFieldNames } from '../../src/tools/reportar/alert.ts';
import { root } from '../../scripts/lib/files.ts';

/** A copy of the site with its own server, which a test can change or stop. */
interface Site { dist: string; url: string; start: () => Promise<void>; stop: () => Promise<void> }
const test = base.extend<{ own: Site }>({
  own: async ({ browserName }, use) => {
    const dist = mkdtempSync(join(tmpdir(), 'ks-'));
    cpSync(join(root, 'dist'), dist, { recursive: true });
    let server: Server & { closeAllConnections?: () => void };
    let port = 0;
    const start = () => new Promise<void>((done) => { server = createSecureServer({ dist, forWebKit: browserName === 'webkit' }); server.listen(port, '127.0.0.1', () => { port = (server.address() as AddressInfo).port; done(); }); });
    const stop = () => new Promise<void>((done) => { server.close(() => { done(); }); server.closeAllConnections?.(); });
    await start();
    await use({ dist, url: `http://localhost:${port}`, start, stop });
    await stop().catch(() => undefined);
    rmSync(dist, { recursive: true, force: true });
  },
});
test.use({ serviceWorkers: 'allow' });

const kept = (page: Page) => page.evaluate(async () => {
  const names = await caches.keys();
  const paths = (await Promise.all(names.map(async (n) => (await (await caches.open(n)).keys()).map((r) => r.url.slice(location.origin.length))))).flat().sort();
  return { names, paths };
});
const listed = (dist: string) => JSON.parse(/^const FILES = (.*);$/m.exec(readFileSync(join(dist, 'sw.js'), 'utf8'))?.[1] ?? '[]') as string[];
const ready = async (page: Page, dist: string) => {
  await expect.poll(async () => (await kept(page)).paths.length, { timeout: 20000 }).toBe(listed(dist).length);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null || navigator.serviceWorker.getRegistration().then((r) => r?.active?.state === 'activated'));
};

test('NAV-6 after one visit the whole site works with no connection', async ({ page, own }, info) => {
  test.skip(info.project.name === 'chromium', 'same engine as the phone project');
  test.slow();
  await page.goto(`${own.url}/`);
  await expect(page.locator('#offline-note .notice:visible')).toHaveCount(0);
  await ready(page, own.dist);
  await own.stop();
  for (const path of ['/emergencia', '/kill-switch/fichas/identity', '/en/kill-switch/registers/external', '/modelos', '/en/', '/recursos', '/notificacoes/']) {
    await page.goto(`${own.url}${path}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[data-note=copy]'), path).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.body).marginTop), 'styles').toBe('0px');
  }
  await page.goto(`${own.url}/pesquisa`);
  await page.locator('#q').fill('swift');
  await expect(page.locator('#q-results li').first()).toBeVisible();
  const word = await page.evaluate(async () => { const r = await fetch('/downloads/registo-de-interfaces-modelo.xlsx'); return [r.status, (await r.arrayBuffer()).byteLength]; });
  expect(word[0]).toBe(200);
  expect(word[1]).toBeGreaterThan(5000);

  // The maps too, 3D code included (MAP-49).
  await page.goto(`${own.url}/mapas#leis/lei-13`);
  await expect(page.locator('#mm')).toHaveAttribute('data-focus', 'lei-13');
  if ((page.viewportSize()?.width ?? 0) < 768) await page.locator('[data-do="open3d"]').click();
  await expect(page.locator('#mm-scene canvas')).toHaveCount(1, { timeout: 15000 });

  // The alert tool works too, still under its own strict policy.
  await page.goto(`${own.url}/reportar`);
  await expect(page.locator('#offline-alert')).toBeHidden();
  await page.locator('#a-institution').fill('ZQX');
  await expect(page.locator('#a-text')).toContainText('ZQX');
  expect(await page.evaluate(() => fetch('/version.json').then(() => 'sent', () => 'blocked'))).toBe('blocked');

  await own.start();
  await page.goto(`${own.url}/emergencia`);
  await expect(page.locator('#offline-note .notice:visible')).toHaveCount(0);
});

test('REP-8 SEC-4 the copy holds the published files and nothing else, even after an alert', async ({ page, own }, info) => {
  test.skip(info.project.name === 'chromium', 'same engine as the phone project');
  test.slow();
  await page.goto(`${own.url}/`);
  await ready(page, own.dist);
  await page.goto(`${own.url}/reportar`);
  for (const f of textFieldNames) await page.locator(`#a-${f}`).fill(`ZQXMARCA${f}`);
  await expect(page.locator('#a-text')).toContainText('ZQXMARCA');
  await page.locator('#a-save').click();
  await page.goto(`${own.url}/notificacoes?x=ZQXMARCA`);
  await page.goto(`${own.url}/nao-existe-ZQXMARCA`);
  await page.goto(`${own.url}/pesquisa`);
  await page.locator('#q').fill('ZQXMARCA');
  const { names, paths } = await kept(page);
  expect(names).toHaveLength(1);
  expect(paths).toEqual([...listed(own.dist)].sort());
  expect(await page.evaluate(async () => {
    const cache = await caches.open((await caches.keys())[0] ?? '');
    for (const r of await cache.keys()) if ((await (await cache.match(r))?.text())?.includes('ZQXMARCA')) return r.url;
    return null;
  })).toBeNull();
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length])).toEqual([0, 0, 0]);
  // The strict policy of the alert tool is kept with the page.
  expect(await page.evaluate(async () => (await caches.match('/reportar'))?.headers.get('content-security-policy'))).toContain("connect-src 'none'");
});

test('SEC-4 a new version replaces the copy, and the off switch removes it', async ({ page, own }, info) => {
  test.skip(info.project.name === 'chromium', 'same engine as the phone project');
  test.slow();
  await page.goto(`${own.url}/emergencia`);
  await ready(page, own.dist);
  const before = (await kept(page)).names;
  // A new version is published while the page is open.
  const change = (file: string, from: string | RegExp, to: string) => { const f = join(own.dist, file); writeFileSync(f, readFileSync(f, 'utf8').replace(from, to)); };
  const build = (JSON.parse(readFileSync(join(own.dist, 'version.json'), 'utf8')) as { build: string }).build;
  change('version.json', build, 'new');
  await page.evaluate(() => { dispatchEvent(new Event('online')); });
  await expect(page.locator('[data-note=old]')).toBeVisible();
  change('emergencia.html', `data-build="${build}"`, 'data-build="new"');
  change('sw.js', /ks-copy-[0-9a-f]+(?=";)/, 'ks-copy-new');
  await page.locator('#offline-reload').click();
  await expect(page.locator('#offline-note .notice:visible')).toHaveCount(0);
  await expect.poll(async () => (await kept(page)).names, { timeout: 20000 }).toEqual(['ks-copy-new']);
  expect(before).not.toEqual(['ks-copy-new']);

  // The off switch (documented in docs/THREAT-MODEL.md)
  writeFileSync(join(own.dist, 'sw.js'), workerSource(false, '', []));
  await page.goto(`${own.url}/`);
  await expect.poll(async () => (await kept(page)).names, { timeout: 20000 }).toEqual([]);
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});

test('SEC-4 TST-3 hostile requests cannot enter or change the copy', async ({ page, own }, info) => {
  test.skip(info.project.name === 'chromium', 'same engine as the phone project');
  test.slow();
  await page.goto(`${own.url}/`);
  await ready(page, own.dist);
  // The host now answers one page with something else. The copy must keep the published page.
  const file = join(own.dist, 'emergencia.html');
  const original = readFileSync(file, 'utf8');
  writeFileSync(file, original.replace('</h1>', ' ZQXFALSO</h1>'));
  await page.goto(`${own.url}/emergencia`);
  await expect(page.locator('h1')).toContainText('ZQXFALSO');
  await page.evaluate(async () => {
    for (const [path, init] of [['/emergencia?x=ZQX', {}], ['/emergencia/', {}], ['/EMERGENCIA', {}], ['/%65mergencia', {}], ['//emergencia', {}], ['/emergencia', { method: 'POST', body: 'ZQX' }], ['/version.json', {}], ['/../emergencia', {}]] as [string, RequestInit][]) await fetch(path, init).catch(() => undefined);
  });
  expect((await kept(page)).paths).toEqual([...listed(own.dist)].sort());
  // A host that refuses or loses the page is no better than no host.
  rmSync(file);
  await page.goto(`${own.url}/emergencia`);
  await expect(page.locator('h1')).not.toContainText('ZQXFALSO');
  await expect(page.locator('.emergency-bar')).toBeVisible();
  await own.stop();
  await page.goto(`${own.url}/emergencia`);
  await expect(page.locator('.emergency-bar')).toBeVisible();
  await expect(page.locator('h1')).not.toContainText('ZQXFALSO');
});

test('NAV-6 the alert tool says when there is no connection, without asking the site', async ({ page, context, own }) => {
  await page.goto(`${own.url}/reportar`);
  await expect(page.locator('#offline-alert')).toBeHidden();
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  await context.setOffline(true);
  await expect(page.locator('#offline-alert')).toBeVisible();
  await context.setOffline(false);
  await expect(page.locator('#offline-alert')).toBeHidden();
  expect(requests).toEqual([]);
});
