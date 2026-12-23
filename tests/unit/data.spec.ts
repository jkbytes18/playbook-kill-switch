import { expect, test } from '@playwright/test';
import { inflateRawSync } from 'node:zlib';
import { isReservedAddress, validateData, type Data } from '../../scripts/lib/validate.ts';
import { cards, pendingCards } from '../../src/data/cards.ts';
import { template } from '../../src/data/downloads.ts';
import { duties } from '../../src/data/duties.ts';
import { groups } from '../../src/data/groups.ts';
import { endpoints } from '../../src/data/registers.ts';
import { sources } from '../../src/data/sources.ts';
import { threats } from '../../src/data/threats.ts';
import type { Endpoint } from '../../src/data/types.ts';
import { columnName, sha256, workbook } from '../../src/tools/xlsx.ts';

const good: Data = { endpoints, cards, pendingCards, groups, threats, duties, sources };
/** The real data with one endpoint changed. */
const change = (id: string, patch: Record<string, unknown>): Data => ({
  ...good, endpoints: endpoints.map((e) => (e.id === id ? ({ ...e, ...patch } as Endpoint) : e)),
});

test('REG-1 REG-2 REG-3 the real data is valid and covers every interface', () => {
  expect(validateData(good)).toEqual([]);
  expect(endpoints.filter((e) => e.register === 'external')).toHaveLength(26);
  expect(endpoints.filter((e) => e.register === 'internal')).toHaveLength(16);
});

const faults: [string, Data, RegExp][] = [
  ['missing level', change('EXT-003', { level: undefined }), /EXT-003\.level/],
  ['missing sequence group', change('EXT-003', { sequence: undefined }), /EXT-003\.sequence/],
  ['unknown level', change('EXT-003', { level: 'N9' }), /EXT-003\.level/],
  ['unknown field', change('EXT-003', { extra: 1 }), /EXT-003/],
  ['missing English text', change('EXT-003', { name: { pt: 'Nome' } }), /EXT-003\.name\.en/],
  ['empty Portuguese text', change('EXT-003', { name: { pt: ' ', en: 'Name' } }), /EXT-003\.name\.pt/],
  ['endpoint without a card', { ...good, pendingCards: pendingCards.filter((x) => x !== 'dns') }, /EXT-005: no shutdown card for dns/],
  ['unknown group', change('EXT-003', { group: 'nothing' }), /EXT-003: unknown group/],
  ['unknown dependency', change('EXT-003', { needs: ['INT-999'] }), /EXT-003: unknown dependency INT-999/],
  ['unknown reporting duty', change('EXT-003', { reportingDuties: ['x'] }), /EXT-003: unknown reporting duty/],
  ['unknown attack', change('EXT-003', { aiAttacks: ['x'] }), /EXT-003: unknown attack/],
  ['circular dependency', change('INT-002', { needs: ['INT-003'] }), /INT-002: must be restored after INT-003/],
  ['neededBy out of date', change('INT-008', { neededBy: [] }), /INT-008: neededBy/],
  ['real address', change('EXT-003', { address: 'https://banco.co.mz' }), /EXT-003: address/],
  ['private address', change('EXT-003', { address: '10.0.0.1' }), /EXT-003: address/],
  ['real domain in the text', change('EXT-003', { exposure: { pt: 'Ver www.empresa.com', en: 'See' } }), /EXT-003: text looks/],
  ['phone number in the text', change('EXT-003', { deputy: { pt: 'Ligar +258 84 000 0000', en: 'Call' } }), /EXT-003: text looks/],
  ['passed but slow', change('EXT-003', { measuredMinutes: 50 }), /EXT-003: passed but slower/],
  ['card without an endpoint', { ...good, cards: [...cards, ...cards.slice(0, 1).map((c) => ({ ...c, id: 'orphan' }))] }, /card orphan: no endpoint/],
  ['card without steps', { ...good, cards: cards.map((c) => ({ ...c, steps: [] })) }, /card mobile-apis\.steps/],
  ['unknown source', { ...good, sources: Object.fromEntries(Object.entries(sources).filter(([id]) => id !== 'L-05')) }, /unknown source L-05/],
  ['duplicate id', { ...good, endpoints: [...endpoints, ...endpoints.slice(0, 1)] }, /used twice: EXT-001/],
];
for (const [name, data, message] of faults) {
  test(`REG-4 REG-5 the build stops on: ${name}`, () => {
    expect(validateData(data).join('\n')).toMatch(message);
  });
}

test('REG-5 only reserved addresses are accepted', () => {
  for (const ok of ['a.example', 'https://a.b.invalid', '192.0.2.1', '203.0.113.0/26', '2001:db8::1']) expect(isReservedAddress(ok), ok).toBe(true);
  for (const bad of ['example.com', 'a.example.com', '192.0.3.1', '192.0.2.256', '198.51.100.1.2', 'http://a.example', '2001:db9::1', '', 'example']) expect(isReservedAddress(bad), bad).toBe(false);
});

/** Reads the files inside a workbook from its central directory, as a spreadsheet program does. */
function unzip(zip: Buffer): Map<string, string> {
  const files = new Map<string, string>();
  const end = zip.length - 22;
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const nameLength = zip.readUInt16LE(at + 28);
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength);
    const start = zip.readUInt32LE(at + 42);
    const data = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
    files.set(name, inflateRawSync(zip.subarray(data, data + zip.readUInt32LE(at + 20))).toString('utf8'));
    at += 46 + nameLength;
  }
  return files;
}

for (const lang of ['pt', 'en'] as const) {
  test(`REG-7 TEC-5 SEC-1 the ${lang} template has dropdowns and guidance, and nothing hidden`, () => {
    const files = unzip(template(lang));
    expect([...files.keys()].sort()).toEqual(['[Content_Types].xml', '_rels/.rels', 'docProps/core.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/workbook.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml', 'xl/worksheets/sheet3.xml']);
    const all = [...files.values()].join('');
    expect(all).not.toMatch(/state="(?:very)?hidden"|<f>|externalLink|macro|vba|TargetMode|lastModifiedBy/i);
    expect(files.get('docProps/core.xml')).toContain('<dc:creator>Playbook Kill Switch</dc:creator>');
    for (const sheet of ['xl/worksheets/sheet2.xml', 'xl/worksheets/sheet3.xml']) {
      const xml = files.get(sheet) ?? '';
      expect(xml.match(/<dataValidation /g)).toHaveLength(36);
      expect(xml.match(/type="list"/g)).toHaveLength(7);
      expect(xml.match(/<row /g)).toHaveLength(1);
    }
    expect(files.get('xl/worksheets/sheet1.xml')).toContain('TLP:AMBER+STRICT');
    expect(sha256(template(lang))).toBe(sha256(template(lang)));
  });
}

test('the workbook writer escapes text and names columns correctly', () => {
  expect([0, 25, 26, 51, 52, 701, 702].map(columnName)).toEqual(['A', 'Z', 'AA', 'AZ', 'BA', 'ZZ', 'AAA']);
  const files = unzip(workbook('a<b', [{ name: 'x', columns: [{ header: '=1+1 & "<c>"', width: 5 }], rows: [] }], '2026-01-01'));
  expect(files.get('xl/worksheets/sheet1.xml')).toContain('=1+1 &amp; &quot;&lt;c&gt;&quot;');
  expect(() => workbook('a', [{ name: 'x', columns: [{ header: 'h', width: 5, options: ['a,b'] }], rows: [], inputRows: 1 }], '2026-01-01')).toThrow();
});
