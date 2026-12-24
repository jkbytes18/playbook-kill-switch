import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { indexMap, maps, mindmaps } from '../../src/tools/mindmap/data.ts';
import { mapWords } from '../../src/tools/mindmap/words.ts';

const app = (page: Page) => page.locator('#mm');
const label = (page: Page, id: string) => page.locator(`#mm-scene [data-id="${id}"]`);
const lit = async (page: Page, id: string) => { await expect(app(page)).toHaveAttribute('data-focus', id); };
/** Waits until the camera has arrived. */
const still = async (page: Page) => { await expect(page.locator('#mm-scene')).toHaveAttribute('data-moving', 'false', { timeout: 15000 }); };
const isPhone = (page: Page): boolean => (page.viewportSize()?.width ?? 0) < 768;
/** Phones start with the list, so the map is opened first (MAP-19). */
const open = async (page: Page, address: string, view: '3d' | '2d' | 'list' = '3d') => {
  await page.goto(address);
  if (isPhone(page)) { await expect(app(page)).toHaveAttribute('data-view', 'list'); await page.locator('[data-do="open3d"]').click(); }
  await expect(page.locator('#mm-scene')).toHaveAttribute('data-frames', /\d/, { timeout: 15000 });
  if (view !== '3d') await page.locator(`[data-view-name="${view}"]`).click();
  await expect(app(page)).toHaveAttribute('data-view', view);
  if (view !== 'list') await still(page);
  await page.evaluate(() => { document.querySelector('#mm')?.scrollIntoView({ block: 'start' }); });
};
const middle = async (page: Page, id: string) => { const b = await label(page, id).boundingBox(); if (!b) throw new Error(`${id} has no label`); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const place = async (page: Page, id: string) => { const p = await middle(page, id); return `${Math.round(p.x)} ${Math.round(p.y)}`; };
/** A point of the drawing with nothing on it. */
const empty = async (page: Page) => {
  const box = await page.locator('#mm-scene').boundingBox();
  if (!box) throw new Error('No scene');
  for (let y = box.y + 90; y < box.y + box.height - 90; y += 24) for (let x = box.x + 250; x < box.x + box.width - 440; x += 24) {
    await page.mouse.move(x, y);
    if (!await page.locator('#mm-stage.is-over').count() && await page.evaluate(([a, b]) => document.elementFromPoint(a ?? 0, b ?? 0)?.closest('#mm-scene') !== null, [x, y])) return { x, y };
  }
  throw new Error('No empty space');
};
const mouseOnly = (name: string) => { test.skip(name !== 'chromium', 'mouse and keyboard on a computer'); };
const touchOnly = (name: string) => { test.skip(name !== 'chromium-360', 'touch, through the browser\'s own input'); };

test('MAP-19 the page opens at its top', async ({ page }) => {
  for (const path of ['/mapas', '/en/maps']) {
    await page.goto(path);
    await expect(app(page)).toHaveClass(/is-on/);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => scrollY), path).toBe(0);
  }
});

test('MAP-19 MAP-20 MAP-42 phones start with the list, and the map opens in the whole window on request', async ({ page }) => {
  test.skip(!isPhone(page), 'phone layout');
  const asked: string[] = [];
  page.on('request', (r) => asked.push(r.url()));
  await page.goto('/mapas#leis');
  await expect(app(page)).toHaveAttribute('data-view', 'list');
  await page.waitForLoadState('networkidle');
  expect(asked.filter((u) => u.includes('scene3d'))).toEqual([]);
  await expect(page.locator('#mm-stage')).toBeHidden();
  const start = page.locator('[data-do="open3d"]'), leave = page.locator('[data-do="leave"]'), reset = page.locator('[data-do="reset"]');
  await expect(leave).toBeHidden();
  await start.click();
  await expect(app(page)).toHaveClass(/is-full/);
  await expect(page.locator('#mm-scene canvas')).toHaveCount(1, { timeout: 15000 });
  for (const button of [leave, reset]) { await expect(button).toBeInViewport({ ratio: 1 }); const b = await button.boundingBox(); expect(Math.min(b?.width ?? 0, b?.height ?? 0)).toBeGreaterThanOrEqual(43.5); }
  await expect(page.locator('#mm-explore')).toBeHidden();
  await leave.click();
  await expect(app(page)).toHaveAttribute('data-view', 'list');
  await expect(app(page)).not.toHaveClass(/is-full/);
  await expect(start).toBeFocused();
  await expect(page.locator('#mm-scene canvas')).toHaveCount(0);
  // The page scrolls again.
  await expect(page.locator('html')).not.toHaveClass(/mm-locked/);
});

test('MAP-1 MAP-31 opens in 3D, with a button per map', async ({ page }) => {
  await open(page, '/mapas');
  await expect(page.locator('a[data-map]')).toHaveCount(maps.length);
  await expect(page.locator('#mm-why')).toBeHidden();
  await expect(page.locator('#mm-scene canvas')).toHaveCount(1);
  for (const map of maps) {
    await page.locator(`a[data-map="${map.id}"]`).click();
    await expect(app(page)).toHaveAttribute('data-map', map.id);
    await expect(page.locator(`a[data-map="${map.id}"]`)).toHaveAttribute('aria-current', 'true');
    await expect(label(page, map.root.id)).toHaveCount(1);
    expect(new URL(page.url()).hash).toBe(`#${map.slug.pt}`);
  }
});

test('MAP-3 MAP-18 a link opens a node with everything known about it, in both languages', async ({ page }) => {
  for (const [lang, address] of [['pt', '/mapas#leis/lei-13'], ['en', '/en/maps#laws/lei-13']] as const) {
    await open(page, address);
    await lit(page, 'lei-13');
    const node = maps.flatMap((m) => indexMap(m).items).find((i) => i.id === 'lei-13')?.node;
    const panel = page.locator('#mm-panel');
    await expect(panel.locator('#mm-title')).toHaveText(node?.label[lang] ?? '?');
    await expect(panel.locator('.mm-text')).toHaveText(node?.description?.[lang] ?? '?');
    await expect(panel.locator('.mm-status')).toHaveText(mindmaps.statuses['in-force'][lang]);
    await expect(panel.locator('.mm-sources a').first()).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(panel.locator('.mm-sources a').first()).toHaveAttribute('target', '_blank');
    await expect(panel.locator('.mm-sources li').first()).toContainText(mapWords[lang].official);
    await expect(panel).toContainText(mapWords[lang].needNet);
    await expect(page.locator('#mm-live')).toHaveCount(1);
  }
  // Changing language keeps the place.
  await expect(page.locator('#lang-switch')).toHaveAttribute('href', /#leis\/lei-13$/);
});

test('MAP-18 a detail without its own text shows the text above it', async ({ page }) => {
  const item = maps.flatMap((m) => indexMap(m).items.map((i) => ({ m, i }))).find(({ i }) => i.level === 4 && !i.node.description);
  test.skip(!item, 'every detail has its own text');
  await open(page, `/mapas#${item?.m.slug.pt}/${item?.i.id}`);
  await expect(page.locator('.mm-text')).toContainText(item?.i.parent?.node.description?.pt ?? '?');
});

test('MAP-3 unknown and hostile addresses do nothing', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { Object.assign(globalThis, { hit: () => { document.documentElement.dataset['hit'] = 'yes'; } }); });
  for (const bad of ['#zqx', '#leis/zqx', '#leis/<img src=x onerror=hit()>zqx', '#"><script>hit()</script>zqx', '#leis/__proto__', `#${'zqx/'.repeat(2000)}`, '#%E0%A4%A']) {
    await page.goto('/');
    await page.goto(`/mapas${bad}`);
    await expect(app(page)).toHaveClass(/is-on/);
    await lit(page, '');
    expect(await page.evaluate(() => document.body.textContent.includes('zqx'))).toBe(false);
  }
  await page.goto('/pesquisa#mapa=zqx"><img src=x onerror=hit()>');
  await expect(page.locator('#q')).toHaveValue('');
  expect(await page.locator('html').getAttribute('data-hit')).toBeNull();
  expect(errors).toEqual([]);
});

test('Section 6, mouse: hover, click, empty space, hold and double-click', async ({ page }, info) => {
  mouseOnly(info.project.name);
  test.slow();
  await open(page, '/mapas#leis');
  const hint = page.locator('#mm-hint'), quiet = await hint.textContent();
  const branch = indexMap(maps.find((m) => m.slug.pt === 'leis') ?? maps[0] as never).root.children[0];
  if (!branch) throw new Error('No branch');

  let p = await middle(page, branch.id);
  await page.mouse.move(p.x, p.y);
  await expect(page.locator('#mm-stage')).toHaveClass(/is-over/);
  await expect(hint).not.toHaveText(quiet ?? '');
  // The label stays under the pointer.
  await page.waitForTimeout(300);
  const now = await middle(page, branch.id);
  expect(Math.hypot(now.x - p.x, now.y - p.y)).toBeLessThan(3);
  await expect.poll(async () => { let n = 0; for (const c of branch.children) n += await label(page, c.id).count(); return n; }).toBeGreaterThan(0);

  await page.mouse.click(p.x, p.y);
  await lit(page, branch.id);
  await still(page);
  await expect(page.locator('#mm-panel')).toBeVisible();

  // Up one level, then to the overview.
  p = await empty(page);
  await page.waitForTimeout(400);
  await page.mouse.click(p.x, p.y);
  await lit(page, branch.parent?.id ?? '');
  await still(page);
  await page.waitForTimeout(400);
  p = await empty(page);
  await page.mouse.click(p.x, p.y);
  await lit(page, '');
  await still(page);

  // Hold: closes the branch and is not also a click.
  const row = page.locator(`li[data-node="${branch.id}"]`);
  await expect(row).toHaveAttribute('aria-expanded', 'true');
  p = await middle(page, branch.id);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await expect(page.locator('.mm-hold')).toHaveAttribute('visibility', 'visible');
  await expect(row).toHaveAttribute('aria-expanded', 'false', { timeout: 4000 });
  await page.mouse.up();
  await lit(page, '');

  // A short press released early does not expand.
  await still(page);
  p = await middle(page, branch.id);
  await page.mouse.dblclick(p.x, p.y);
  await page.waitForURL(/\/pesquisa/);
  await expect(page.locator('#q')).toHaveValue(branch.node.label.pt);
  expect(new URL(page.url()).hash).toBe(`#mapa=${branch.id}`);
});

test('Section 6, mouse: drag rotates, right-drag moves, wheel zooms, and none of them is a click', async ({ page }, info) => {
  mouseOnly(info.project.name);
  test.slow();
  for (const view of ['3d', '2d'] as const) {
    await open(page, '/mapas#organizacao', view);
    const root = maps.find((m) => m.slug.pt === 'organizacao')?.root.id ?? '', first = maps.find((m) => m.slug.pt === 'organizacao')?.root.children[0]?.id ?? '';
    const drag = async (button: 'left' | 'right') => {
      const p = await middle(page, root);
      await page.mouse.move(p.x, p.y);
      await page.mouse.down({ button });
      for (let i = 1; i <= 6; i++) await page.mouse.move(p.x + i * 14, p.y + i * 5);
      await page.mouse.up({ button });
    };
    let before = await place(page, view === '3d' ? first : root);
    await drag('left');
    await expect.poll(async () => await label(page, view === '3d' ? first : root).count() ? place(page, view === '3d' ? first : root) : 'gone').not.toBe(before);
    await lit(page, '');
    if (view === '3d') {
      await page.locator('[data-do="reset"]').click();
      await still(page);
      before = await place(page, root);
      await drag('right');
      await expect.poll(() => place(page, root)).not.toBe(before);
      await lit(page, '');
    }
    await page.locator('[data-do="reset"]').click();
    await still(page);
    const frames = Number(await page.locator('#mm-scene').getAttribute('data-frames'));
    const p = await middle(page, root);
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, -400);
    await expect.poll(async () => Number(await page.locator('#mm-scene').getAttribute('data-frames'))).toBeGreaterThan(frames);
    await lit(page, '');
  }
});

test('Section 6, keyboard: every action works, and only while the map has the focus', async ({ page }, info) => {
  mouseOnly(info.project.name);
  test.slow();
  const map = maps.find((m) => m.slug.pt === 'leis');
  const root = map?.root, branch = root?.children[0];
  if (!root || !branch) throw new Error('No map');
  await open(page, '/mapas#leis');
  await page.locator('[data-do="reset"]').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('-');
  await lit(page, '');

  const stage = page.locator('#mm-stage');
  await stage.focus();
  for (const key of ['ArrowLeft', 'ArrowUp', 'Shift+ArrowRight', '+', '-']) {
    const before = await place(page, branch.id);
    await page.keyboard.press(key);
    await expect.poll(async () => await label(page, branch.id).count() ? place(page, branch.id) : 'gone', { message: key }).not.toBe(before);
    await page.keyboard.press('0');
    await still(page);
  }
  await page.keyboard.press('Enter');
  await lit(page, root.id);
  // Opened by keyboard: the focus moves to the details, and comes back on close (MAP-54).
  await expect(page.locator('#mm-title')).toBeFocused();
  await expect(page.locator('#mm-live')).toContainText(root.label.pt);
  await page.keyboard.press('Escape');
  await lit(page, '');
  await expect(stage).toBeFocused();

  await page.keyboard.press('Enter');
  await stage.focus();
  await page.keyboard.press('Enter');
  await lit(page, branch.id);
  await stage.focus();
  const row = page.locator(`li[data-node="${branch.id}"]`), was = await row.getAttribute('aria-expanded');
  await page.keyboard.press(' ');
  await expect(row).not.toHaveAttribute('aria-expanded', was ?? '');
  await page.keyboard.press('Backspace');
  await lit(page, root.id);
  await page.keyboard.press('Escape');
  await lit(page, '');
  await page.keyboard.press('s');
  await page.waitForURL(/\/pesquisa/);
  await expect(page.locator('#q')).toHaveValue(root.label.pt);
});

test('Section 6, touch on a tablet: tap, empty space, hold, and one finger only after asking', async ({ page }, info) => {
  touchOnly(info.project.name);
  test.slow();
  await page.setViewportSize({ width: 820, height: 900 });
  await open(page, '/mapas#leis');
  const map = maps.find((m) => m.slug.pt === 'leis'), root = map?.root;
  if (!root) throw new Error('No map');
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...points: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, id) => ({ ...p, id })) });
  const swipe = async (from: { x: number; y: number }, dx: number, dy: number) => {
    await touch('touchStart', from);
    for (let i = 1; i <= 8; i++) await touch('touchMove', { x: from.x + (dx * i) / 8, y: from.y + (dy * i) / 8 });
    await touch('touchEnd');
  };
  const explore = page.locator('#mm-explore');
  await expect(explore).toHaveText(mapWords.pt.explore);

  // Without asking, one finger scrolls the page and the map stays put (MAP-20).
  const p = await middle(page, root.id), top = await page.evaluate(() => scrollY);
  await swipe(p, 0, -160);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 40);
  await lit(page, '');
  // Wait until the page has stopped gliding.
  await expect.poll(async () => { const at = await page.evaluate(() => scrollY); await page.waitForTimeout(150); return await page.evaluate(() => scrollY) === at; }).toBe(true);
  await page.evaluate(() => { document.querySelector('#mm')?.scrollIntoView({ block: 'start' }); });

  await explore.click();
  await expect(explore).toHaveText(mapWords.pt.leave);
  await expect(explore).toBeInViewport();
  // The browser applies the new touch mode with the next picture. No hand is faster than that.
  await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => { requestAnimationFrame(done); }); }));
  const from = await middle(page, root.id), y = await page.evaluate(() => scrollY), frames = Number(await page.locator('#mm-scene').getAttribute('data-frames'));
  await swipe(from, 90, 30);
  await expect.poll(async () => Number(await page.locator('#mm-scene').getAttribute('data-frames'))).toBeGreaterThan(frames);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await lit(page, '');
  // Two fingers zoom.
  const before = await label(page, root.id).count() ? await place(page, root.id) : 'gone';
  const c = { x: 180, y: 380 };
  await touch('touchStart', { x: c.x - 30, y: c.y }, { x: c.x + 30, y: c.y });
  for (let i = 1; i <= 8; i++) await touch('touchMove', { x: c.x - 30 - i * 9, y: c.y + i * 4 }, { x: c.x + 30 + i * 9, y: c.y + i * 4 });
  await touch('touchEnd');
  await expect.poll(async () => await label(page, root.id).count() ? place(page, root.id) : 'away').not.toBe(before);
  await lit(page, '');
  await explore.click();
  await page.locator('[data-do="reset"]').click();
  await still(page);

  const t = await middle(page, root.id);
  await page.touchscreen.tap(t.x, t.y);
  await lit(page, root.id);
  await expect(page.locator('#mm-panel')).toBeVisible();
  await still(page);
  // The tap itself must not also press something in the sheet that opened under it.
  await expect(page.locator('#mm-panel')).not.toHaveClass(/is-tall/);
  // The node stays visible above the sheet (MAP-19).
  const sheet = await page.locator('#mm-panel').boundingBox(), name = await label(page, root.id).boundingBox();
  expect((name?.y ?? 9999) + (name?.height ?? 0)).toBeLessThanOrEqual(sheet?.y ?? 0);

  // Hold.
  const row = page.locator(`li[data-node="${root.id}"]`), was = await row.getAttribute('aria-expanded'), h = await middle(page, root.id);
  await touch('touchStart', h);
  await expect(row).not.toHaveAttribute('aria-expanded', was ?? '', { timeout: 4000 });
  await touch('touchEnd');
  await lit(page, root.id);
  await page.locator('[data-do="close"]').click();
  await lit(page, '');
});

test('MAP-20 in the full-screen map of a phone one finger rotates and a tap focuses', async ({ page }, info) => {
  touchOnly(info.project.name);
  test.slow();
  await open(page, '/mapas#leis');
  const root = maps.find((m) => m.slug.pt === 'leis')?.root;
  if (!root) throw new Error('No map');
  const cdp = await page.context().newCDPSession(page), from = await middle(page, root.id), was = await place(page, root.id);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await expect(page.locator('#mm-hint')).toHaveText(mapWords.pt.hint.full3d);
  const other = await label(page, root.children?.[0]?.id ?? '').boundingBox();
  await send('touchStart', from);
  for (let i = 1; i <= 8; i++) await send('touchMove', { x: from.x + i * 11, y: from.y + i * 3 });
  await send('touchEnd');
  await expect.poll(async () => { const now = await label(page, root.children?.[0]?.id ?? '').boundingBox(); return `${await place(page, root.id)} ${Math.round(now?.x ?? -1)}`; }).not.toBe(`${was} ${Math.round(other?.x ?? -1)}`);
  await lit(page, '');
  await page.locator('[data-do="reset"]').click();
  await still(page);
  const t = await middle(page, root.id);
  await page.touchscreen.tap(t.x, t.y);
  await lit(page, root.id);
  await expect(page.locator('#mm-panel')).toBeVisible();
});

test('MAP-19 the sheet has a handle and a close button, and the legend starts closed', async ({ page }, info) => {
  test.skip(info.project.name === 'chromium', 'phone layout');
  await open(page, '/mapas#leis/lei-13');
  await expect(page.locator('#mm-legend')).not.toHaveAttribute('open', '');
  const panel = page.locator('#mm-panel'), low = (await panel.boundingBox())?.height ?? 0;
  await page.locator('.mm-handle').click();
  await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeGreaterThan(low + 40);
  await page.locator('.mm-close').click();
  await expect(panel).toBeHidden();
  await lit(page, '');
});

test('Section 7: the same node stays selected in every view', async ({ page }) => {
  await open(page, '/mapas#leis/lei-13');
  for (const view of ['2d', 'list', '3d', 'list', '2d', '3d']) {
    await page.locator(`[data-view-name="${view}"]`).click();
    await expect(app(page)).toHaveAttribute('data-view', view);
    await lit(page, 'lei-13');
    await expect(page.locator('#mm-title')).toBeVisible();
    if (view === 'list') await expect(page.locator('li[data-node="lei-13"]')).toHaveAttribute('aria-selected', 'true');
    else await expect(label(page, 'lei-13')).toHaveCount(1, { timeout: 15000 });
  }
});

test('MAP-30 the list is a tree with full keyboard support', async ({ page }, info) => {
  mouseOnly(info.project.name);
  await open(page, '/mapas#leis', 'list');
  const map = maps.find((m) => m.slug.pt === 'leis'), root = map?.root, branch = root?.children[0], leaf = branch?.children[0];
  if (!root || !branch || !leaf) throw new Error('No map');
  const row = (id: string) => page.locator(`li[data-node="${id}"]`);
  await expect(page.locator('ul[role="tree"]:visible')).toHaveCount(1);
  await expect(page.locator('ul[role="tree"]:visible [tabindex="0"]')).toHaveCount(1);
  await row(root.id).focus();
  for (const [key, id] of [['ArrowRight', branch.id], ['ArrowRight', leaf.id], ['ArrowLeft', branch.id], ['ArrowDown', leaf.id], ['Home', root.id]] as const) { await page.keyboard.press(key); await expect(row(id), key).toBeFocused(); }
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(row(branch.id)).toHaveAttribute('aria-expanded', 'false');
  await expect(row(leaf.id)).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(row(leaf.id)).toBeVisible();
  await page.keyboard.press('Enter');
  await lit(page, branch.id);
  await expect(page.locator('#mm-title')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(row(branch.id)).toBeFocused();
});

test('MAP-42 without JavaScript the page is a complete list', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? '' });
  const page = await context.newPage();
  await page.goto('/mapas');
  const items = maps.flatMap((m) => indexMap(m).items);
  await expect(page.locator('li[data-node]:visible')).toHaveCount(items.length);
  await expect(page.locator('.mm-links a[target="_blank"]:visible')).toHaveCount(items.reduce((n, i) => n + (i.node.links?.length ?? 0), 0));
  await expect(page.locator('#mm-stage')).toBeHidden();
  await expect(page.locator('[data-do]:visible')).toHaveCount(0);
  await context.close();
});

test('MAP-31 without WebGL the map opens in 2D and says why', async ({ page }) => {
  await page.addInitScript(() => { const old = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) { return String(a[0]).startsWith('webgl') ? null : old.apply(this, a); } as never; });
  const asked: string[] = [];
  page.on('request', (r) => asked.push(r.url()));
  await page.goto('/en/maps#laws/lei-13');
  if (isPhone(page)) { await expect(page.locator('[data-do="open3d"]')).toBeHidden(); await page.locator('[data-view-name="3d"]').click(); }
  await expect(app(page)).toHaveAttribute('data-view', '2d');
  await expect(page.locator('#mm-why')).toContainText(mapWords.en.noWebgl);
  await expect(page.locator('[data-do="try3d"]')).toBeHidden();
  await expect(label(page, 'lei-13')).toHaveCount(1);
  expect(asked.filter((u) => u.includes('scene3d'))).toEqual([]);
});

test('MAP-31 MAP-33 with reduced motion the map opens in 2D, and 3D has no flight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/mapas#leis');
  if (isPhone(page)) await page.locator('[data-do="open3d"]').click();
  else {
    await expect(app(page)).toHaveAttribute('data-view', '2d');
    await expect(page.locator('#mm-why')).toContainText(mapWords.pt.reducedMotion);
    await page.locator('[data-do="try3d"]').click();
  }
  await expect(app(page)).toHaveAttribute('data-view', '3d');
  await expect(label(page, 'lei-13')).toHaveCount(0);
  await expect(page.locator('#mm-scene canvas')).toHaveCount(1, { timeout: 15000 });
  await expect(page.locator('[data-do="rotate"]')).toBeHidden();
  await page.goto('/mapas#leis/lei-13');
  await page.locator('[data-view-name="3d"]').click();
  await still(page);
  const frames = await page.locator('#mm-scene').getAttribute('data-frames');
  await page.waitForTimeout(600);
  // Nothing moves, not even the ring.
  expect(await page.locator('#mm-scene').getAttribute('data-frames')).toBe(frames);
});

test('MAP-32 a lost graphics context does not lose the node', async ({ page }) => {
  test.slow();
  await open(page, '/mapas#leis/lei-13');
  await page.evaluate(() => { document.querySelector<HTMLCanvasElement>('#mm-scene canvas')?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); });
  await expect(app(page)).toHaveAttribute('data-view', '2d', { timeout: 15000 });
  await lit(page, 'lei-13');
  await expect(page.locator('#mm-why')).toContainText(mapWords.pt.lost);
  await expect(label(page, 'lei-13')).toHaveCount(1);
});

test('MAP-45 no memory is kept after 20 changes of map and of view, and nothing is drawn at rest', async ({ page }, info) => {
  test.skip(info.project.name === 'webkit-360', 'one engine is enough');
  test.slow();
  await open(page, '/mapas#leis');
  const scene = page.locator('#mm-scene'), memory = () => scene.getAttribute('data-memory');
  const ids = maps.map((m) => m.id), round = async () => { for (const id of [...ids.filter((i) => i !== 'leis'), 'leis']) { await page.locator(`a[data-map="${id}"]`).click(); await expect(label(page, maps.find((m) => m.id === id)?.root.id ?? '')).toHaveCount(1); await still(page); } };
  await round();
  const first = await memory();
  for (let i = 0; i < 5; i++) await round();
  expect(await memory()).toBe(first);
  for (let i = 0; i < 10; i++) for (const v of ['2d', '3d']) { await page.locator(`[data-view-name="${v}"]`).click(); await expect(scene.locator('canvas')).toHaveCount(v === '3d' ? 1 : 0); }
  await still(page);
  // The first frames still settle the size and the light.
  await page.waitForTimeout(500);
  const at = await scene.getAttribute('data-frames');
  await page.waitForTimeout(700);
  expect(await scene.getAttribute('data-frames')).toBe(at);
});

test('MAP-16 MAP-17 buttons: expand, collapse, zoom, legend, rotation, full screen and link', async ({ page, context, browserName }) => {
  test.slow();
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/mapas#organizacao');
  const act = (name: string) => page.locator(`[data-do="${name}"]`), deep = page.locator('section[data-map="organizacao"] li[data-node][aria-level="3"][aria-expanded]').first();
  await act('expand').click();
  await expect(deep).toHaveAttribute('aria-expanded', 'true');
  await act('collapse').click();
  await expect(deep).toHaveAttribute('aria-expanded', 'false');
  for (const name of ['in', 'out']) { const was = Number(await page.locator('#mm-scene').getAttribute('data-frames')); await act(name).click(); await expect.poll(async () => Number(await page.locator('#mm-scene').getAttribute('data-frames'))).toBeGreaterThan(was); }
  await act('rotate').click();
  await expect(act('rotate')).toHaveAttribute('aria-pressed', 'true');
  await act('rotate').click();
  await expect(act('rotate')).toHaveAttribute('aria-pressed', 'false');
  if (!await page.locator('#mm-legend[open]').count()) await page.locator('#mm-legend summary').click();
  await page.locator('[data-level="3"]').click();
  await expect(page.locator('[data-level="3"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-level="3"]').click();
  await page.locator('#mm-legend summary').click();
  if (browserName === 'chromium') {
    await act('link').click();
    await expect(page.locator('#toast')).toHaveText(mapWords.pt.copied);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/mapas#organizacao$/);
  }
  if (!isPhone(page)) await act('full').click();
  await expect(app(page)).toHaveClass(/is-full/);
  await act(isPhone(page) ? 'leave' : 'full').click();
  await expect(app(page)).not.toHaveClass(/is-full/);
});

test('MAP-51 controls are at least 44 px, and every state passes axe', async ({ page }) => {
  test.slow();
  await open(page, '/mapas#leis/lei-13');
  const small = await page.locator('#mm button:visible, #mm-maps a:visible, .mm-maps a:visible').evaluateAll((all) => all.map((b) => { const r = b.getBoundingClientRect(); return { name: b.getAttribute('aria-label') ?? b.textContent.trim(), w: r.width, h: r.height }; }).filter((r) => r.w < 43.5 || r.h < 43.5));
  expect(small).toEqual([]);
  for (const view of ['3d', '2d', 'list']) {
    await page.locator(`[data-view-name="${view}"]`).click();
    await expect(app(page)).toHaveAttribute('data-view', view);
    const axe = new AxeBuilder({ page }).include('#mm').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']);
    if (view === 'list') {
      // axe compares the name of a row with the text of its whole branch. What WCAG 2.5.3 asks is checked here instead.
      axe.disableRules(['label-content-name-mismatch']);
      const wrong = await page.locator('li[data-node]').evaluateAll((all) => all.filter((li) => !li.getAttribute('aria-label')?.startsWith(li.querySelector('.mm-name')?.textContent ?? '?')).map((li) => li.id));
      expect(wrong).toEqual([]);
    }
    const found = (await axe.analyze()).violations;
    expect(found.map((v) => `${view} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  }
});

test('MAP-29 the printed page has the whole map as a drawing', async ({ page }, info) => {
  mouseOnly(info.project.name);
  await open(page, '/mapas#leis');
  await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); });
  await page.emulateMedia({ media: 'print' });
  const map = maps.find((m) => m.slug.pt === 'leis');
  await expect(page.locator('#mm-print [data-id]')).toHaveCount(map ? indexMap(map).items.length : -1);
  await expect(page.locator('#mm-print svg')).toBeVisible();
  await page.evaluate(() => { dispatchEvent(new Event('afterprint')); });
  await expect(page.locator('#mm-print svg')).toHaveCount(0);
});

test('MAP-48 using the maps stores nothing and asks for nothing outside', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL ?? '')) outside.push(r.url()); });
  await open(page, '/mapas#leis/lei-13');
  await page.locator('[data-view-name="2d"]').click();
  await page.locator('[data-view-name="list"]').click();
  expect(outside).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length])).toEqual([0, 0, 0]);
});
