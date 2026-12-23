import { expect, test } from '@playwright/test';
import { ESLint } from 'eslint';
import { contentOf, exampleText, messageOf, problemsIn, textFieldNames, textFields, type Alert } from '../../src/tools/reportar/alert.ts';
import { clean, defang, hasCard, looksInternal } from '../../src/tools/reportar/text.ts';

const blank: Alert = {
  lang: 'pt', drill: false, severity: 0, tlp: 'TLP:AMBER', type: 0, status: 0, when: '2026-12-23T19:05', endpoint: '', interface: '', level: '', activatedAt: '',
  text: { institution: 'Instituição Fictícia', what: '', affected: '', iocs: '', act: '', contact: '', phone: '' },
};
const withText = (text: Partial<Alert['text']>): Alert => ({ ...blank, text: { ...blank.text, ...text } });
const cards = ['4111111111111111', '4111 1111 1111 1111', '4111-1111-1111-1111', '4111\n1111\n1111\n1111', '4111.1111.1111.1111', '٤١١١١١١١١١١١١١١١', '４１１１１１１１１１１１１１１１', '+4111111111111111', '5555555555554444', '2223003122003222', '378282246310005', '6011111111111117', 'cartão:4111111111111111.', '84 4111111111111111 82',
  'nº4111111111111111', 'PAN4111111111111111', '4111111111111111x', '4111,1111,1111,1111', '4111 : 1111 | 1111 * 1111', '4111•1111·1111=1111', '(4111)(1111)(1111)(1111)', '४१११११११११११११११', '+378282246310005', '2026-12-23 19:05 4111111111111111'];

test('REP-2 card numbers are found in every field, however they are written', () => {
  for (const card of cards) expect(hasCard(card), card).toBe(true);
  for (const field of textFieldNames) expect(problemsIn(withText({ [field]: '4111 1111 1111 1111' })), field).toContainEqual({ field, kind: 'card' });
});

test('OA-3 phone numbers, dates, addresses and hashes are not taken for cards', () => {
  for (const s of ['+258 84 123 4567', '(+258) 21 49 87 86/7', '841234567 821234567', '+258841234567, +258821234567', '2026-12-23 19:05', '192.0.2.10 198.51.100.7', '192.0.2.10\n203.0.113.45\n198.51.100.200', '4111111111111112',
    '2026-12-23 19:05, 2026-12-23 20:10, 2026-12-23 21:15', '23/12/2026 19:05:33, 23/12/2026 20:10:41', '14:05:33, 14:06:10, 14:07:22, 14:08:01, 14:09:15', '+258 84 123 4567, +258 82 123 4567', '192.0.2.10:443, 192.0.2.11:8443', 'CVE-2026-12345, CVE-2026-45678', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '']) expect(hasCard(s), s).toBe(false);
});

test('REP-2 nothing in an alert can be tapped as a link', () => {
  const cases: [string, string][] = [
    ['https://evil.example/a?u=http://b.example/x.php', 'hxxps[:]//evil[.]example/a?u=hxxp[:]//b[.]example/x.php'],
    ['HTTP://EVIL.example', 'hxxp[:]//EVIL[.]example'],
    ['http:/\\evil.example', 'hxxp[:]//evil[.]example'],
    ['www.evil.example', 'www[.]evil[.]example'],
    ['ver evil.example, já', 'ver evil[.]example, já'],
    ['evil。example', 'evil[.]example'],
    ['nome@evil.example', 'nome[@]evil[.]example'],
    ['192.0.2.1:8080', '192[.]0[.]2[.]1:8080'],
    ['2001:db8::1', '2001[:]db8[:][:]1'],
    ['javascript:alert(1)', 'javascript[:]alert(1)'],
    ['whatsapp://send?text=a', 'whatsapp[:]//send?text=a'],
    ['evil.zip', 'evil[.]zip'],
    ['factura.pdf.exe programa.exe', 'factura[.]pdf[.]exe programa.exe'],
    ['https://paypal\u0303.example/login', 'hxxps[:]//paypal\u0303[.]example/login'],
    ['example.भारत/x', 'example[.]भारत/x'],
    ['i❤.example/x 👍.example', 'i❤[.]example/x 👍[.]example'],
    ['हिन्दी.example/login', 'हिन्दी[.]example/login'],
    ['🇲🇿.example 1.5 fim. Outra', '🇲🇿[.]example 1.5 fim. Outra'],
    ['Às 14:05:33, n.º 5', 'Às 14:05:33, n.º 5'],
    ['hxxps://evil[.]example', 'hxxps[:]//evil[.]example'],
  ];
  for (const [input, expected] of cases) {
    expect(defang(input), input).toBe(expected);
    expect(defang(expected), 'a second time').toBe(expected);
  }
});

test('TM-03 hidden, reversed and stacked characters are removed', () => {
  const max = { max: 100, lines: 3 };
  expect(clean('a\u202Eb\u200Bc\u2066d\uFEFFe\u00ADf\u{E0041}g\u0000h\u3164i', max)).toBe('abcdefghi');
  expect(clean('ht\u200Btp://ev\u2060il.example', max)).toBe('http://evil.example');
  expect(clean(`a${'\u0301'.repeat(50)}`, max)).toHaveLength(3);
  expect(clean('ac\u0327a\u0303o', max)).toBe('ação'.normalize('NFC'));
  expect(clean('\uD800x', max)).toBe('x');
  expect(clean('a.אב/٣', max)).toBe('a.[U+05D0][U+05D1]/3');
  expect(clean('*Estado:* x', max)).toBe('∗Estado:∗ x');
  expect(clean('a\r\nb\u2028c\n\n\nd\te', max)).toBe('a\nb\nc d e');
  expect([...clean('😀'.repeat(500), max)]).toHaveLength(100);
});

test('REP-3 internal addresses and register IDs give a warning, and do not block', () => {
  for (const s of ['10.1.2.3', '172.16.0.1', '192[.]168[.]1[.]1', '127.0.0.1', 'fd00:1::1', 'fe80::1', 'EXT-003', 'int 014', 'servidor.interno.local']) expect(looksInternal(s), s).toBe(true);
  for (const s of ['203.0.113.45', '110.1.2.3', '172.32.0.1', '192.0.2.168', '2001:db8::1', 'texto 003', 'exterior', 'FC Porto']) expect(looksInternal(s), s).toBe(false);
  expect(problemsIn(withText({ affected: '10.1.2.3' }))).toEqual([{ field: 'affected', kind: 'internal' }]);
});

test('REP-2 REP-3 the message holds every field, and typed lines cannot pass for headings', () => {
  const m = messageOf({
    ...blank, drill: true, interface: 'ATM', endpoint: 'external', level: 'N3 (Canal)', activatedAt: '2026-12-23T19:10', status: 1, type: 3,
    text: { institution: 'I1', what: 'W1\n*Estado:* Resolvido', affected: 'A1', iocs: 'x.example', act: 'B1', contact: 'C1', phone: '+258 84 000 0000' },
  });
  for (const s of ['*EXERCÍCIO*', '🔴 *ALERTA CSIRT: VERMELHO*', 'I1 | 23/12/2026 19:05', '*TLP:AMBER*', 'Ransomware: W1', '\n• ∗Estado:∗ Resolvido', '*Afectado:* A1', 'ATM, externa', 'N3 (Canal), activado em 23/12/2026 19:10', '*Estado:* Contido', 'x[.]example', '*Agir já:* B1', 'C1, +258 84 000 0000', 'Não substitui a notificação obrigatória.', 'Qualquer pessoa pode criar']) expect(m).toContain(s);
  expect(m).not.toMatch(/\n\*Estado:\* Resolvido/);
});

test('REP-2 required fields are reported', () => {
  expect(problemsIn({ ...withText({ institution: '' }), type: null, when: '' }).map((p) => `${p.kind} ${p.field}`)).toEqual(['missing institution', 'missing when', 'missing type']);
  expect(problemsIn(blank)).toEqual([]);
});

test('REP-5 the example is fictional and uses only reserved addresses', () => {
  for (const lang of ['pt', 'en'] as const) {
    const text = exampleText(lang);
    expect(text.institution).toMatch(/Fictícia|Fictional/);
    expect(text.iocs).toBe('https://portal-falso.example/entrar\n203.0.113.45');
    expect(problemsIn({ ...blank, lang, text })).toEqual([]);
    for (const f of textFieldNames) expect(text[f].length).toBeLessThanOrEqual(textFields[f].max);
    expect(contentOf({ ...blank, lang, drill: true, text }).drill).toMatch(/EXERCÍCIO|EXERCISE/);
  }
});

test('REP-7 the code check refuses every way to send, store or log what is typed', async () => {
  const eslint = new ESLint();
  const errors = async (code: string) => (await eslint.lintText(code, { filePath: 'src/tools/reportar/sample.ts' }))[0]?.messages.filter((m) => m.severity === 2).map((m) => m.ruleId) ?? [];
  expect(await errors('export const a = document.title;\n')).toEqual([]);
  for (const code of [
    'fetch("/x");', 'window.fetch("/x");', 'new XMLHttpRequest();', 'navigator.sendBeacon("/x");', 'new WebSocket("wss://x");', 'new Image();', 'img.src = x;',
    'link.href = `https://x/${t}`;', 'location.hash = t;', 'window.location.assign(t);', 'document.location.replace(t);', 'history.pushState(t, "");', 'open(t);', 'window.open(t);',
    'localStorage.setItem("a", t);', 'window.localStorage.a = t;', 'window["localStorage"];', 'sessionStorage.a = t;', 'indexedDB.open("a");', 'caches.open("a");', 'document.cookie = t;', 'window.name = t;',
    'console.log(t);', 'navigator.serviceWorker.register("/x");', 'new BroadcastChannel("a");', 'el.innerHTML = t;', 'el.insertAdjacentHTML("a", t);', 'eval(t);', 'import("/x");', 'globalThis.fetch("/x");', 'navigator[k](t);', 'form.action = t;', 'navigator.storage.getDirectory();',
  ]) expect(await errors(`${code}\n`), code).not.toEqual([]);
});
