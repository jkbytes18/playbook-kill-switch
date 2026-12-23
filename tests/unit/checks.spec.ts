import { expect, test } from '@playwright/test';
import { htmlProblems } from '../../scripts/lib/html.ts';
import { compareLists, compareStrings } from '../../scripts/lib/parity.ts';
import { parseTerms, secretsIn, termMatchers } from '../../scripts/lib/scan.ts';
import { headersFor, withoutUpgrade } from '../../scripts/lib/secure-server.ts';
import { en } from '../../src/i18n/en.ts';
import { pt } from '../../src/i18n/pt.ts';
import { officeText } from '../../scripts/lib/unzip.ts';
import { wordDocument } from '../../src/tools/docx.ts';

test('LANG-3 parity check catches missing, empty and extra text', () => {
  expect(compareStrings(pt, en)).toEqual([]);
  const withoutSkip = Object.fromEntries(Object.entries(en).filter(([key]) => key !== 'skip'));
  expect(compareStrings(pt, withoutSkip)).toEqual(['missing in English: skip']);
  expect(compareStrings(pt, { ...en, menu: ' ' })).toEqual(['empty English text: menu']);
  expect(compareStrings(pt, { ...en, extra: 'x' })).toEqual(['missing in Portuguese: extra']);
  expect(compareStrings(pt, { ...en, pages: { ...en.pages, home: undefined } })).toHaveLength(1);
  expect(compareStrings({ a: ['x', 'y'] }, { a: ['x'] })).toEqual(['missing in English: a.1']);
  expect(compareLists('file', ['a', 'b'], ['b', 'c'])).toHaveLength(2);
});

test('TEC-3 output check catches unsafe HTML', () => {
  expect(htmlProblems('<p class="a">Texto com acentuação</p><script type="module" src="/a.js"></script>')).toEqual([]);
  for (const bad of [
    '<style>a{}</style>', '<p style="color:red">', '<script>x()</script>', '<script type="module">x()</script>',
    '<button onclick="x()">', '<!-- note -->', '<a href="javascript:x()">', '<iframe src="/a">', '<form>',
    '<p>a\u202Eb</p>', '<p>a\u200Bb</p>', '<p>a\u{E0041}b</p>',
  ]) expect(htmlProblems(bad), bad).not.toEqual([]);
});

test('SEC-8 secret patterns match, and ordinary text does not', () => {
  // Built from parts, so that this file does not trip the scan itself.
  for (const s of [`ghp_${'a'.repeat(36)}`, `AKIA${'A'.repeat(16)}`, `-----BEGIN ${'PRIVATE KEY'}-----`, ['https://u', 'pw@example.org'].join(':'), ['password', '"longenough1"'].join(' = ')]) {
    expect(secretsIn(s), s.slice(0, 6)).not.toEqual([]);
  }
  expect(secretsIn('A palavra-passe e o token devem ser revogados: https://example.org/a')).toEqual([]);
});

test('NEU-1 term matching ignores case and accents, and short terms stand alone', () => {
  const terms = parseTerms('# comment\n\nInstituição Fictícia\nXYZ\n');
  const [long, short] = termMatchers(terms);
  expect(terms).toHaveLength(2);
  expect(long?.('a INSTITUICAO ficticia aqui')).toBe(true);
  expect(short?.('o xyz, aqui')).toBe(true);
  expect(short?.('axyzb')).toBe(false);
});

test('the WebKit test server differs from the real policy by one directive only', () => {
  const csp = new Map(headersFor('/')).get('Content-Security-Policy') ?? '';
  expect(csp).toContain('upgrade-insecure-requests');
  expect(`${withoutUpgrade(csp)}; upgrade-insecure-requests`).toBe(csp);
});

test('SEC-3 every address gets exactly one value of each header', () => {
  for (const path of ['/', '/en/', '/emergencia', '/reportar', '/reportar/', '/en/share-alert', '/nada', '/_astro/a.js', '/og/a.png', '/reportar.html']) {
    const names = headersFor(path).map(([k]) => k);
    expect(new Set(names).size, path).toBe(names.length);
    expect(names, path).toContain('Content-Security-Policy');
    expect(names, path).toContain('Cross-Origin-Resource-Policy');
  }
});

test('TST-2 the scan sees words inside a Word file, even when formatting splits them', () => {
  const file = wordDocument('T', [{ kind: 'text', text: 'Nome [CAMPO] Exemplo' }], 'f', 'pt', '2026-01-01');
  const [match] = termMatchers(['Nome [CAMPO] Exemplo']);
  expect(match?.(file.toString('latin1'))).toBe(false);
  expect(officeText(file).split('\n').some((line) => match?.(line))).toBe(true);
});
