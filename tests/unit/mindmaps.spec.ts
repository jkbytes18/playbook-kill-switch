import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { globSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { deadlineProblems, mindmapProblems, oldNodes } from '../../scripts/lib/mindmaps.ts';
import { overlap, placeLabels } from '../../src/tools/mindmap/labels.ts';
import { hashOf, indexMap, maps, mindmaps, pageAddress, readHash, type MapNode, type MindMap, type MindMaps } from '../../src/tools/mindmap/data.ts';
import { layout2d, layout3d, length, spaceOf, sub } from '../../src/tools/mindmap/layout.ts';
import { above, collapseAll, expandAll, isExpanded, setFocus, startState, toggle, visibleItems } from '../../src/tools/mindmap/state.ts';

const today = new Date('2026-12-24');
const copy = (): MindMaps => structuredClone(mindmaps);
const find = (data: MindMaps, id: string): MapNode => {
  const walk = (n: MapNode): MapNode | undefined => (n.id === id ? n : n.children.map(walk).find(Boolean));
  const node = data.maps.map((m) => walk(m.root)).find(Boolean);
  if (!node) throw new Error(`No node ${id}`);
  return node;
};

test('MAP-34 the published data is valid, and every kind of mistake is caught', () => {
  expect(mindmapProblems(mindmaps, today)).toEqual([]);
  const breaks: [string, (d: MindMaps) => void][] = [
    ['id used twice', (d) => { find(d, 'lei-14').id = 'lei-13'; }],
    ['bad id', (d) => { find(d, 'lei-14').id = '<b>'; }],
    ['label missing', (d) => { find(d, 'lei-14').label.en = ' '; }],
    ['description missing', (d) => { delete find(d, 'lei-14').description; }],
    ['unknown status', (d) => { find(d, 'lei-14').status = 'maybe' as never; }],
    ['a status needs the date', (d) => { delete find(d, 'lei-14').lastChecked; }],
    ['bad date', (d) => { find(d, 'lei-14').lastChecked = '2030-01-01'; }],
    ['no such page', (d) => { find(d, 'lei-14').page = '/nada'; }],
    ['bad link', (d) => { find(d, 'lei-14').links = [{ label: { pt: 'a', en: 'a' }, url: 'http://www.incm.gov.mz/', official: true }]; }],
    ['bad link', (d) => { find(d, 'lei-14').links = [{ label: { pt: 'a', en: 'a' }, url: 'javascript:alert(1)', official: true }]; }],
    ['outside address not allowed', (d) => { find(d, 'lei-14').links = [{ label: { pt: 'a', en: 'a' }, url: 'https://example.com/', official: false }]; }],
    ['not an official site', (d) => { find(d, 'lei-14').links = [{ label: { pt: 'a', en: 'a' }, url: 'https://leiciber.co.mz/', official: true }]; }],
    ['unknown field', (d) => { Object.assign(find(d, 'lei-14'), { html: 'x' }); }],
  ];
  for (const [message, act] of breaks) { const d = copy(); act(d); expect(mindmapProblems(d, today).join('\n'), message).toContain(message); }
});

test('MAP-40 the incident map repeats the deadlines of the notification page', () => {
  expect(deadlineProblems(mindmaps)).toEqual([]);
  const d = copy(), n = find(d, 'inc-reg1');
  n.description = { pt: 'Prazo: 48 horas, contadas da detecção.', en: 'Deadline: 48 hours, from detection.' };
  expect(deadlineProblems(d)).toHaveLength(2);
});

test('MAP-39 warns about nodes last checked more than 60 days ago', () => {
  expect(oldNodes(mindmaps, today)).toEqual([]);
  expect(oldNodes(mindmaps, new Date('2027-03-01')).length).toBeGreaterThan(20);
});

test('MAP-3 only addresses that exist in the data are read', () => {
  for (const m of maps) for (const lang of ['pt', 'en'] as const) {
    for (const { id } of indexMap(m).items) expect(readHash(hashOf(m, lang, id))).toEqual({ map: m, id });
    expect(readHash(hashOf(m, lang, null))).toEqual({ map: m, id: null });
  }
  for (const bad of ['', '#', '#nada', '#leis/lei-13/x', '#__proto__', '#constructor/constructor', '#<img src=x onerror=alert(1)>', '#%6ceis', `#${'a'.repeat(5000)}`, '#LEIS']) expect(readHash(bad), bad.slice(0, 40)).toBeNull();
  for (const bad of ['#leis/nada', '#leis/__proto__', '#leis/<svg onload=alert(1)>', '#leis/seg-soc']) expect(readHash(bad)?.id, bad).toBeNull();
});

/** A made-up map of any size, with branches of different sizes. */
function made(count: number): MindMap {
  const node = (i: number): MapNode => ({ id: `n${i}`, label: { pt: `Ponto ${i}`, en: `Node ${i}` }, children: [] });
  const all = [node(0)], open = [all[0] as MapNode];
  for (let i = 1; i < count; i++) {
    const n = node(i), parent = i <= 7 ? open[0] : all[1 + ((i * 7) % Math.min(i - 1, 60))];
    (parent as MapNode).children.push(n);
    all.push(n);
  }
  return { id: 'made', slug: { pt: 'feito', en: 'made' }, order: 9, button: { pt: 'Feito', en: 'Made' }, root: all[0] as MapNode };
}

test('MAP-2 MAP-36 positions are the same every time and no two nodes touch, even with 300', () => {
  for (const map of [...maps, made(300)]) for (const tall of [false, true]) {
    const index = indexMap(map), at = layout3d(index, tall);
    expect(at.size).toBe(index.items.length);
    expect([...layout3d(indexMap(map), tall)]).toEqual([...at]);
    let least = Infinity;
    index.items.forEach((a, i) => { for (const b of index.items.slice(i + 1)) {
      const p = at.get(a.id), q = at.get(b.id);
      if (p && q) least = Math.min(least, length(sub(p, q)) - spaceOf(a.level) - spaceOf(b.level));
    } });
    expect(least, map.id).toBeGreaterThanOrEqual(0);
  }
});

test('MAP-29 rows of the flat map do not share a place', () => {
  for (const map of maps) for (const tall of [false, true]) {
    const index = indexMap(map), at = layout2d(index, new Set(index.items.map((i) => i.id)), 48, tall);
    const places = [...at.values()].map((p) => `${Math.round(p.x)} ${Math.round(p.y)}`);
    expect(new Set(places).size).toBe(index.items.length);
  }
});

test('MAP-11 labels never overlap, and the more important one stays', () => {
  const wanted = Array.from({ length: 60 }, (_, i) => ({ n: i, width: 120, height: 34, x: 100 + (i % 10) * 45, y: 100 + Math.floor(i / 10) * 30, r: 14 }));
  const placed = placeLabels(wanted, [], { x: 0, y: 0, width: 900, height: 600 });
  expect(placed[0]?.of.n).toBe(0);
  expect(placed.length).toBeLessThan(60);
  placed.forEach((a, i) => { for (const b of placed.slice(i + 1)) expect(overlap(a.box, b.box, 0)).toBe(false); });
});

test('MAP-27 MAP-28 the map starts with levels 1 to 3, and any node is at most four actions away', () => {
  for (const map of maps) {
    const s = startState(map);
    expect(Math.max(...visibleItems(s).map((i) => i.level))).toBeLessThanOrEqual(3);
    for (const item of s.index.items) {
      // Focusing a node on show opens it. Count the steps from the start.
      const fresh = startState(map);
      let steps = 1;
      const target = fresh.index.byId.get(item.id);
      if (!target) throw new Error(item.id);
      while (!visibleItems(fresh).includes(target)) {
        let up = target;
        while (up.parent && !visibleItems(fresh).includes(up)) up = up.parent;
        setFocus(fresh, up);
        steps++;
      }
      expect(steps, item.id).toBeLessThanOrEqual(3); // One more for choosing the map.
    }
  }
});

test('MAP-16 expanding, collapsing and going up keep a sensible selection', () => {
  const s = startState(maps.find((m) => m.id === 'laws' || m.slug.en === 'laws') as MindMap), law = s.index.byId.get('lei-13');
  if (!law?.parent) throw new Error('lei-13');
  setFocus(s, law);
  expect(above(s)).toBe(law.parent);
  toggle(s, law.parent);
  expect(s.focus).toBe(law.parent);
  expect(isExpanded(s, law.parent)).toBe(false);
  expandAll(s);
  expect(visibleItems(s)).toHaveLength(s.index.items.length);
  collapseAll(s);
  expect(Math.max(...visibleItems(s).map((i) => i.level))).toBe(2);
});

test('MAP-35 pages open in the reader\'s language', () => {
  expect(pageAddress('/notificacoes', 'en')).toMatch(/^\/en\//);
  expect(pageAddress('/nada', 'en')).toBeNull();
});

test('MAP-43 the 3D code is at most 250 KB compressed and only the maps page can ask for it', () => {
  const dist = new URL('../../dist/', import.meta.url).pathname, chunks = globSync(`${dist}_astro/scene3d.*.js`);
  expect(chunks).toHaveLength(1);
  const name = (chunks[0] ?? '').split('/').at(-1) ?? '';
  expect(gzipSync(readFileSync(chunks[0] ?? '')).length).toBeLessThan(250 * 1024);
  const users = globSync(`${dist}_astro/*.js`).filter((f) => !f.endsWith(name) && readFileSync(f, 'utf8').includes(name));
  expect(users).toHaveLength(1);
  const pages = globSync(`${dist}**/*.html`).filter((f) => readFileSync(f, 'utf8').includes((users[0] ?? '').split('/').at(-1) ?? '?'));
  expect(pages.map((f) => f.slice(dist.length)).sort()).toEqual(['en/maps.html', 'mapas.html']);
  for (const f of pages) expect(readFileSync(f, 'utf8')).not.toContain(name);
});
