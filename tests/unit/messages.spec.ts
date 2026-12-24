import { expect, test } from '@playwright/test';
import { strayDeadlines, writtenDeadlines } from '../../scripts/lib/deadlines.ts';
import { messageProblems } from '../../scripts/lib/messages.ts';
import { templateProblems } from '../../scripts/lib/templates.ts';
import { fill, messageFields, situations, smsParts, withoutAccents, type Situation } from '../../src/data/client-messages.ts';
import { downloads, wordTemplate } from '../../src/data/downloads.ts';
import { legalNotifications, practiceNotifications } from '../../src/data/notifications.ts';
import { templateIds, templates } from '../../src/data/templates/index.ts';
import { wordDocument } from '../../src/tools/docx.ts';
import { sha256 } from '../../src/tools/package.ts';
import { unzip } from '../../scripts/lib/unzip.ts';

test('CC-3 CC-4 CC-5 CC-6 CC-8 CC-9 every client message follows the rules', () => {
  expect(messageProblems(situations)).toEqual([]);
  expect(situations.map((s) => s.id)).toEqual(['suspensao', 'parcial', 'sem-novidades', 'reposto', 'clientes-afectados']);
});

/** The real messages with the first situation changed. */
const change = (patch: Partial<Situation>): Situation[] => situations.map((s, i) => (i === 0 ? { ...s, ...patch } : s));
const both = (pt: string, en = 'x') => ({ pt, en });
const faults: [string, Situation[], RegExp][] = [
  ['alarming word', change({ social: both('Sofremos um ATAQUE. Nunca lhe pedimos PIN') }), /social pt: alarming word/],
  ['alarming word in English', change({ social: both('x', 'We were hacked') }), /social en: alarming word/],
  ['shutdown level', change({ social: both('Isolamento N3 activo') }), /social pt: detail/],
  ['vendor', change({ social: both('x', 'Our vendor is working on it') }), /social en: detail/],
  ['false cause', change({ social: both('Estamos em manutenção') }), /social pt: false cause/],
  ['early promise', change({ social: both('x', 'Your money is safe') }), /social en: false cause or early promise/],
  ['vague time', change({ social: both('Voltamos em breve') }), /social pt: false cause/],
  ['link in an SMS', change({ sms: both('Veja https://a.invalid', 'See www.a.invalid') }), /sms pt: links[\s\S]*sms en: links/],
  ['SMS that is too long', change({ sms: both(`{service} ${'a'.repeat(140)}`, '{service}') }), /sms pt: 165 characters/],
  ['no PIN reminder', change({ notice: { title: both('t'), text: both('Suspenso até às {time}', 'Suspended until {time}') } }), /notice pt: no reminder/],
  ['different fields in the two languages', change({ social: both('{service}', '{channels}') }), /social: the languages use different fields/],
  ['no time for the next update', change({ email: { subject: both('a'), body: [both('b')] }, notice: { title: both('a'), text: both('b') } }), /no time for the next update/],
];
for (const [name, data, message] of faults) test(`CC the build stops on: ${name}`, () => { expect(messageProblems(data).join('\n')).toMatch(message); });

test('CC-8 the SMS counter knows the alphabet and the limits', () => {
  expect(smsParts('a'.repeat(160))).toBe(1);
  expect(smsParts('a'.repeat(161))).toBe(2);
  expect(smsParts('ã'.repeat(70))).toBe(1);
  expect(smsParts(`${'a'.repeat(70)}ç`)).toBe(2);
  expect(smsParts('à è é')).toBe(1);
  expect(withoutAccents('até às 18h30, acção')).toBe('ate as 18h30, accao');
});

test('CC-8 with real field lengths, each SMS without accents is a single message', () => {
  for (const s of situations) for (const lang of ['pt', 'en'] as const) {
    for (const value of [(id: keyof typeof messageFields) => messageFields[id].example[lang], (id: keyof typeof messageFields) => 'x'.repeat(messageFields[id].max ?? 999)]) {
      const sms = withoutAccents(fill(s.sms[lang], lang, value));
      expect(sms).not.toMatch(/[^ -~]/);
      expect(sms.length, `${s.id} ${lang}: ${sms}`).toBeLessThanOrEqual(160);
    }
  }
});

test('PB-5 every recipient in the spec is covered, and duties are kept apart from good practice', () => {
  expect(legalNotifications.map((n) => n.id)).toEqual(['bdm-pagamentos', 'bdm-incidente', 'empresas-pagamentos', 'pagamentos-instantaneos', 'csirt-nacional', 'csirt-sectorial', 'bdm-centros-dados', 'bdm-trimestral']);
  expect(practiceNotifications.map((n) => n.id).sort()).toEqual(['administracao', 'clientes', 'colaboradores', 'comunicacao-social', 'fornecedores', 'grupo', 'marcas-cartoes', 'operadores-pagamentos', 'outros-csirts', 'policia', 'risco-conformidade', 'seguradora', 'telecomunicacoes']);
});

test('PB-5 a wrong or hand-typed deadline is found', () => {
  expect(strayDeadlines('10 dias úteis, 30 working days, preliminar em 15 minutos, preliminary report within 24 hours')).toEqual([]);
  expect(strayDeadlines('20 dias úteis')).toHaveLength(1);
  expect(strayDeadlines('Relatório preliminar em 30 minutos')).toHaveLength(1);
  expect(strayDeadlines('preliminary report within 48 hours')).toHaveLength(1);
  expect(writtenDeadlines('prazo de dez dias úteis')).toHaveLength(1);
});

test('PB-6 every template is complete in both languages', () => { expect(templateProblems()).toEqual([]); });

test('PB-6 the regulator templates keep the numbering of the official forms', () => {
  const labels = (id: 'outage-report' | 'incident-interim' | 'incident-final', lang: 'pt' | 'en') => templates[id].blocks.flatMap((b) => (b.kind === 'fields' ? b.rows.map(([l]) => /^\d+(?:\.\d+)?/.exec(l[lang])?.[0] ?? '') : [])).filter(Boolean);
  const to = (n: number, prefix = '') => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);
  for (const lang of ['pt', 'en'] as const) {
    expect(labels('outage-report', lang)).toEqual([...to(4), ...to(14)]);
    expect([...new Set(labels('incident-interim', lang))]).toEqual(['1', '2', '3', '4.1', '4.2', '4.3', '5', '6', '7', '8', '9.1', '9.2', '9.3', '10', '11']);
    expect(labels('incident-final', lang)).toEqual([...to(13, '1.'), ...to(6, '2.')]);
  }
});

for (const lang of ['pt', 'en'] as const) {
  test(`PB-6 TEC-5 SEC-1 the ${lang} Word files are well formed and hold nothing hidden`, () => {
    for (const id of templateIds) {
      const files = unzip(wordTemplate(id, lang));
      expect([...files.keys()].sort()).toEqual(['[Content_Types].xml', '_rels/.rels', 'docProps/core.xml', 'word/_rels/document.xml.rels', 'word/document.xml', 'word/footer1.xml', 'word/numbering.xml', 'word/styles.xml']);
      const all = [...files.values()].join('');
      expect(all).not.toMatch(/macro|vba|TargetMode|w:vanish|w:del\b|w:ins\b|w:comment|instrText|fldSimple|lastModifiedBy|altChunk|w:object/i);
      expect(files.get('docProps/core.xml')).toContain('<dc:creator>Playbook Kill Switch</dc:creator>');
      const text = (files.get('word/document.xml') ?? '');
      for (const [, n] of text.matchAll(/<w:numId w:val="(\d+)"/g)) expect(files.get('word/numbering.xml')).toContain(`<w:num w:numId="${n ?? ''}">`);
      for (const [, s] of text.matchAll(/<w:pStyle w:val="(\w+)"/g)) expect(files.get('word/styles.xml')).toContain(`w:styleId="${s ?? ''}"`);
      expect(sha256(wordTemplate(id, lang))).toBe(sha256(wordTemplate(id, lang)));
    }
  });
}

test('the Word writer escapes text and marks the fields', () => {
  const xml = unzip(wordDocument('a<b', [{ kind: 'text', text: '<w:x/> & "[CAMPO]"' }], 'f', 'pt', '2026-01-01')).get('word/document.xml') ?? '';
  expect(xml).toContain('&lt;w:x/&gt; &amp; &quot;');
  expect(xml).toMatch(/w:fill="FAF1CF"\/><\/w:rPr><w:t xml:space="preserve">\[CAMPO\]/);
});

test('PB-6 each language has 13 Word files and one spreadsheet, with different names', () => {
  expect(downloads).toHaveLength(28);
  expect(new Set(downloads.map((d) => d.file)).size).toBe(28);
});
