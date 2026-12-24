import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { bookFingerprint, bookOf } from '../../scripts/lib/book.ts';
import { allIds, attributes } from '../../scripts/lib/html.ts';
import { entriesOf, sectionsOf, words } from '../../scripts/lib/index.ts';
import { cachedPaths, fileOf, workerSource } from '../../scripts/lib/offline.ts';
import { pageProblems, type PageData } from '../../scripts/lib/pages.ts';
import { cards } from '../../src/data/cards.ts';
import { calendar, plan, results, scenarios, selfAssessment } from '../../src/data/exercises.ts';
import { furtherReading } from '../../src/data/further.ts';
import { glossary } from '../../src/data/glossary.ts';
import { openPoints } from '../../src/data/open-points.ts';
import { barLinks, menuGroups, menuTop } from '../../src/data/menu.ts';
import playbook from '../../src/data/playbook.json' with { type: 'json' };
import { incidentFlow, phases, severity, tools } from '../../src/data/response.ts';
import { raci, roles } from '../../src/data/roles.ts';
import { whatsAppShare } from '../../src/data/share.ts';
import { pageIds } from '../../src/data/routes.ts';
import { site } from '../../src/data/site.ts';
import { threats } from '../../src/data/threats.ts';
import { formatDate } from '../../src/i18n/index.ts';
import { find, fold, snippet, terms, type Entry } from '../../src/scripts/search-match.ts';

const good: PageData = { glossary, roles, raci: [...raci], scenarios, calendar, plan, selfAssessment, results, openPoints, phases, incidentFlow, severity, tools, furtherReading, threats, cardIds: cards.map((c) => c.id) };
const first = <T>(list: readonly T[]): T => { const x = list[0]; if (x === undefined) throw new Error('empty'); return x; };

test('PB-1 to PB-8 the real data is valid', () => { expect(pageProblems(good)).toEqual([]); });

const faults: [string, Partial<PageData>, RegExp][] = [
  ['term twice', { glossary: [...glossary, first(glossary)] }, /glossary: used twice/],
  ['missing English', { glossary: [{ ...first(glossary), meaning: { pt: 'a' } as never }, ...glossary.slice(1)] }, /glossary\.0\.meaning: text missing/],
  ['role missing from the matrix', { roles: { ...roles, extra: { name: { pt: 'a', en: 'a' }, does: { pt: 'a', en: 'a' }, deputy: null, line: 'first', answersFor: null } } }, /role extra: not in the RACI/],
  ['unknown role', { raci: [{ ...first(raci), a: 'nobody' }, ...raci.slice(1)] }, /unknown role nobody/],
  ['activity that nobody does', { raci: [{ ...first(raci), r: [] }, ...raci.slice(1)] }, /nobody does the work/],
  ['role twice in one activity', { raci: [{ ...first(raci), r: ['board'] }, ...raci.slice(1)] }, /board appears twice/],
  ['unknown card', { scenarios: [{ ...first(scenarios), cards: ['x'] }, ...scenarios.slice(1)] }, /unknown card x/],
  ['unknown attack', { scenarios: [{ ...first(scenarios), threats: ['x'] }, ...scenarios.slice(1)] }, /unknown attack x/],
  ['times out of order', { scenarios: [{ ...first(scenarios), events: [...first(scenarios).events].reverse() }, ...scenarios.slice(1)] }, /times out of order/],
  ['two scenarios', { scenarios: scenarios.slice(1) }, /asks for three/],
  ['results with a gap', { results: results.slice(1) }, /do not cover every score/],
  ['open point missing', { openPoints: openPoints.slice(1) }, /open points: number 2 out of order/],
  ['threat without signs', { threats: { x: { ...first(Object.values(threats)), signs: [] } } }, /threat x: needs a card/],
  ['severity level missing', { severity: severity.slice(1) }, /four levels/],
];
for (const [name, patch, problem] of faults) test(`PB-1 to PB-8 rejects: ${name}`, () => { expect(pageProblems({ ...good, ...patch }).join('\n')).toMatch(problem); });

const entries: Entry[] = [
  ['/a', 'Notificações', '', 'Quem avisar e quando.'],
  ['/b#x', 'Fichas', 'Sessões', 'Termine as sessões activas e notifique o responsável.'],
  ['/c', 'Outra', '', 'Texto sobre a autonomia do atacante.'],
];
const index = entries.map((entry) => ({ entry, folded: entry.slice(1).map(fold) }));
const paths = (q: string) => find(index, q).map((h) => h.entry[0]);

test('NAV-1 search ignores accents and case, and puts titles first', () => {
  expect(paths('NOTIFICACOES')).toEqual(['/a']);
  expect(paths('notif')).toEqual(['/a', '/b#x']);
  expect(paths('sessoes activas')).toEqual(['/b#x']);
  expect(paths('sessões inexistente')).toEqual([]);
  expect(paths('  ')).toEqual([]);
  // Characters with a meaning in patterns are only text.
  for (const q of ['.*', '(', '[a-z]+', '\\', '$^', 'N1+']) expect(() => paths(q)).not.toThrow();
  expect(terms('AMBER+STRICT, já!')).toEqual(['amber+strict', 'ja']);
  for (const s of ['İstanbul ﬁm Ação', 'a\u0301b', '😀 x']) expect(fold(s)).toHaveLength(s.length);
});
test('NAV-1 the snippet keeps the original text and marks the words', () => {
  const text = `${'palavra '.repeat(40)}Acção de isolamento ${'fim '.repeat(60)}`;
  const parts = snippet(text, 'accao');
  expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(['Acção']);
  expect(parts.map((p) => p.text).join('').length).toBeLessThan(200);
  expect(snippet('Curto', 'x')).toEqual([{ text: 'Curto', hit: false }]);
});
test('NAV-1 the index reads pages and sections, and refuses nested sections', () => {
  const html = '<main class="wrap"><h1>T&amp;C</h1><p class="summary">Um resumo</p><section id="a"><h2>Dois</h2><p>Um <strong>corte</strong>, já.</p><svg><text>não</text></svg></section></main>';
  expect(entriesOf('/p', html)).toEqual([['/p', 'T&C', '', 'Um resumo'], ['/p#a', 'T&C', 'Dois', 'Um corte, já.']]);
  expect(() => sectionsOf('<section id="a"><section id="b"></section></section>')).toThrow();
  expect(words('a<br>b &lt;x&gt;')).toBe('a b <x>');
});

test('SEC-4 the list of files to keep holds pages and their files only', () => {
  const files = ['index.html', 'en/index.html', '404.html', 'emergencia.html', 'sw.js', 'version.json', 'search/pt.json', '_astro/a.js', 'downloads/a.docx', 'downloads/b.pdf', 'og/pt.png', 'robots.txt'];
  expect(cachedPaths(files)).toEqual(['/', '/en/', '/emergencia', '/search/pt.json', '/_astro/a.js', '/downloads/a.docx']);
  expect(cachedPaths(files).every((p) => fileOf(p, files))).toBe(true);
  expect(workerSource(true, 'ks-copy-1', ['/'])).toMatch(/^const CACHE = "ks-copy-1";\nconst FILES = \["\/"\];\n/);
  expect(workerSource(false, 'x', ['/'])).not.toContain('fetch');
});

test('NAV-3 a shared address holds only the title and the public address', () => {
  expect(whatsAppShare('Níveis & cortes', 'https://example.org/a')).toBe('https://wa.me/?text=N%C3%ADveis%20%26%20cortes%0Ahttps%3A%2F%2Fexample.org%2Fa');
});
test('LANG-4 Portuguese months take a capital letter', () => { expect([formatDate('2026-12-03', 'pt'), formatDate('2026-12-03', 'en')]).toEqual(['3 de Dezembro de 2026', '3 December 2026']); });

for (const lang of ['pt', 'en'] as const) {
  test(`NAV-4 ${lang}: the book has every chapter, working links and no repeated ids`, () => {
    const html = bookOf(lang);
    const ids = allIds(html);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
    for (const c of cards) expect(ids).toContain(`c-${c.id}`);
    for (const href of attributes(html, 'a', 'href')) {
      if (href.startsWith('#')) expect(ids, href).toContain(href.slice(1));
      else expect(href).toMatch(/^https:\/\//);
    }
    expect(html).not.toMatch(/<script|<button|wa\.me|page-tools/);
    expect(html).toContain(site.version);
    expect(playbook[lang].source).toBe(bookFingerprint(lang));
  });
}

test('the menu holds every page once', () => {
  const inMenu = [...menuTop, 'emergency', ...Object.values(menuGroups).flat()];
  expect([...inMenu].sort()).toEqual([...pageIds].sort());
  for (const { id } of barLinks) expect(inMenu).toContain(id);
});

test('DES-5 text is readable on every surface, also over the brightest part of the light pools', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  const light = (name: string): number => {
    const hex = new RegExp(`--${name}: #([0-9A-F]{6});`).exec(css)?.[1];
    if (!hex) throw new Error(`no --${name}`);
    const [r = 0, g = 0, b = 0] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const weak: string[] = [];
  for (const ink of ['text', 'text-muted', 'text-subtle', 'accent', 'critical', 'warning', 'success']) for (const paper of ['bg', 'surface', 'surface-raised', 'glow']) {
    const [a, b] = [light(ink), light(paper)].sort((x, y) => y - x) as [number, number];
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < 4.5) weak.push(`${ink} on ${paper}: ${ratio.toFixed(2)}`);
  }
  expect(weak).toEqual([]);
});
