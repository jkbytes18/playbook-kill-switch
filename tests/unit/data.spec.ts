import { expect, test } from '@playwright/test';
import { isReservedAddress, validateData, type Data } from '../../scripts/lib/validate.ts';
import { cards, pendingCards } from '../../src/data/cards.ts';
import { template } from '../../src/data/downloads.ts';
import { channels } from '../../src/data/channels.ts';
import { citations } from '../../src/data/citations.ts';
import { deadlines } from '../../src/data/deadlines.ts';
import { duties } from '../../src/data/duties.ts';
import { clocksAt, examples } from '../../src/data/examples.ts';
import { groups } from '../../src/data/groups.ts';
import { levels, twoPersonCuts } from '../../src/data/levels.ts';
import { legalNotifications, practiceNotifications } from '../../src/data/notifications.ts';
import { endpoints } from '../../src/data/registers.ts';
import { sources } from '../../src/data/sources.ts';
import { stages, totalMinutes } from '../../src/data/stages.ts';
import { threats } from '../../src/data/threats.ts';
import type { Endpoint, Example } from '../../src/data/types.ts';
import { sha256, zip } from '../../src/tools/package.ts';
import { columnName, workbook } from '../../src/tools/xlsx.ts';
import { unzip } from '../../scripts/lib/unzip.ts';

const good: Data = { endpoints, cards, pendingCards, groups, threats, duties, sources, levels, twoPersonCuts, stages, examples, channels, citations, deadlines, notifications: { legal: legalNotifications, practice: practiceNotifications } };
/** The real data with one endpoint changed. */
const change = (id: string, patch: Record<string, unknown>): Data => ({
  ...good, endpoints: endpoints.map((e) => (e.id === id ? ({ ...e, ...patch } as Endpoint) : e)),
});

/** The real data with the first example (the mobile APIs) changed. */
const changeExample = (patch: (x: Example) => Partial<Example>): Data => ({ ...good, examples: examples.map((x, i) => (i === 0 ? { ...x, ...patch(x) } : x)) });

test('REG-1 REG-2 REG-3 the real data is valid and covers every interface', () => {
  expect(validateData(good)).toEqual([]);
  expect(endpoints.filter((e) => e.register === 'external')).toHaveLength(26);
  expect(endpoints.filter((e) => e.register === 'internal')).toHaveLength(16);
});

const paymentOutage = duties['payment-outage'];
if (!paymentOutage) throw new Error('duty not found');
const faults: [string, Data, RegExp][] = [
  ['missing level', change('EXT-003', { level: undefined }), /EXT-003\.level/],
  ['missing sequence group', change('EXT-003', { sequence: undefined }), /EXT-003\.sequence/],
  ['unknown level', change('EXT-003', { level: 'N9' }), /EXT-003\.level/],
  ['unknown field', change('EXT-003', { extra: 1 }), /EXT-003/],
  ['missing English text', change('EXT-003', { name: { pt: 'Nome' } }), /EXT-003\.name\.en/],
  ['empty Portuguese text', change('EXT-003', { name: { pt: ' ', en: 'Name' } }), /EXT-003\.name\.pt/],
  ['endpoint without a card', { ...good, cards: cards.filter((x) => x.id !== 'dns') }, /EXT-005: no shutdown card for dns/],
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
  ['target above the level maximum', change('EXT-003', { targetMinutes: 16 }), /EXT-003: target is above the maximum for N2/],
  ['wrong authority for the level', change('EXT-003', { authorises: { pt: 'Outra pessoa', en: 'Someone else' } }), /EXT-003: authority/],
  ['automatic N3 cut', change('EXT-012', { approval: 'automatic' }), /EXT-012: may not be automatic/],
  ['automatic N2 cut that was not tested', change('INT-006', { testResult: 'not-tested' }), /INT-006: may not be automatic/],
  ['two-person approval below N4', change('EXT-003', { approval: 'executive' }), /EXT-003: approval/],
  ['sensitive cut with only one person', change('EXT-019', { approval: 'human' }), /EXT-019: approval/],
  ['sensitive cut with the authority of its level', change('INT-001', { authorises: levels.N3.authority }), /INT-001: authority/],
  ['two-person rule for an unknown endpoint', { ...good, twoPersonCuts: { ...twoPersonCuts, endpoints: [...twoPersonCuts.endpoints, 'EXT-999'] } }, /unknown endpoint EXT-999/],
  ['levels out of order', { ...good, levels: { ...levels, N5: { ...levels.N5, maxMinutes: 1 } } }, /level N5: maximum/],
  ['example with an unknown endpoint', changeExample((x) => ({ steps: x.steps.map((s) => ({ ...s, endpoints: ['EXT-999'] })) })), /unknown endpoint EXT-999/],
  ['example with times out of order', changeExample((x) => ({ steps: [...x.steps].reverse() })), /times are out of order/],
  ['example with a late report', changeExample((x) => ({ steps: x.steps.map((s) => (s.minute === 29 ? { ...s, minute: 32 } : s)) })), /15 minute report is outside its limit/],
  ['example with a missing report', changeExample((x) => ({ steps: x.steps.map((s) => (s.minute === 70 ? { ...s, sends: [] } : s)) })), /60 minute report must be sent once/],
  ['example with a report that is not due', changeExample((x) => ({ clocks: x.clocks.map((c) => (c.end === null ? c : { ...c, end: 26 })) })), /although the duty does not apply/],
  ['example that misses the target', changeExample((x) => ({ steps: x.steps.map((s) => (s.minute === 20 ? { ...s, minute: 22 } : s)) })), /not confirmed within/],
  ['clock that disagrees with the text of the duty', { ...good, duties: { ...duties, 'payment-outage': { ...paymentOutage, reports: [{ name: { pt: 'a', en: 'a' }, minutes: 20 }] } } }, /does not give the 20 minute limit/],
  ['reporting channel without a source', { ...good, channels: channels.map((c) => ({ ...c, sources: [], toConfirm: null })) }, /channel 0: has no source/],
  ['deadline that disagrees with the clock', { ...good, deadlines: { ...deadlines, 'outage-preliminary': { ...deadlines['outage-preliminary'], minutes: 20, limit: { pt: '20 minutos', en: '20 minutes' } } } }, /no clock of 20 minutes/],
  ['clock without a deadline', { ...good, deadlines: Object.fromEntries(Object.entries(deadlines).filter(([id]) => id !== 'incident-preliminary')) }, /1440 minute report has no entry/],
  ['deadline whose text differs', { ...good, deadlines: { ...deadlines, 'outage-interim': { ...deadlines['outage-interim'], limit: { pt: '45 minutos', en: '60 minutes' } } } }, /outage-interim: the text does not say 60/],
  ['legal duty without a source', { ...good, notifications: { ...good.notifications, legal: legalNotifications.map((n) => ({ ...n, sources: [] })) } }, /bdm-pagamentos: has no source/],
  ['good practice shown as a legal duty', { ...good, notifications: { legal: [...legalNotifications, ...practiceNotifications], practice: [] } }, /seguradora: a legal duty needs a deadline/],
  ['deadline missing from the table', { ...good, notifications: { ...good.notifications, legal: legalNotifications.filter((n) => n.id !== 'bdm-trimestral') } }, /deadline quarterly: not in the notification table/],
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

test('KS-3 every interface has a finished card', () => {
  expect(pendingCards).toEqual([]);
  expect(cards.map((c) => c.id).sort()).toEqual(Object.keys(groups).sort());
});

test('KS-4 the eight most sensitive cuts need two people, one of them an executive', () => {
  const two = endpoints.filter((e) => e.approval === 'executive');
  expect(two.map((e) => e.id)).toEqual(['EXT-018', 'EXT-019', 'EXT-020', 'EXT-021', 'EXT-022', 'INT-001', 'INT-005', 'INT-008']);
  for (const e of two) expect(e.authorises.en).toBe('CSIRT on-duty lead and on-duty executive');
});

test('KS-5 the targets add up to less than the published breakout time', () => {
  expect(totalMinutes).toBe(20);
});

test('KS-9 the clocks count from the start and stop when they should', () => {
  const reports = (id: string) => duties[id]?.reports ?? [];
  const at = (example: number, minute: number) => {
    const x = examples[example];
    if (!x) throw new Error('example not found');
    return clocksAt(x, x.steps.findIndex((s) => s.minute === minute), reports).map((c) => `${c.report} ${c.due} ${c.state}`);
  };
  expect(at(0, 13)).toEqual(['1440 1440 running']);
  expect(at(0, 16)).toEqual(['1440 1440 running', '15 31 running', '60 76 running']);
  expect(at(0, 29)).toEqual(['1440 1440 running', '15 31 sent', '60 76 running']);
  expect(at(0, 180)).toEqual(['1440 1440 running']);
  expect(at(1, 23)).toEqual(['1440 1440 running', '15 31 stopped', '60 76 stopped']);
  expect(at(1, 60)).toEqual(['1440 1440 running']);
});

test('SEC-1 Office files have the same bytes on every computer, so their published hashes always match', () => {
  const text = 'abc'.repeat(1000);
  const file = zip([['a.xml', text]]);
  // Method 0: stored as is. A compressed file would depend on the processor of the build host.
  expect(file.readUInt16LE(8)).toBe(0);
  expect(file.includes(text)).toBe(true);
  expect(sha256(file)).toBe('46389955ed26a54b4b252c9325ce1c357db314221125fcb2978facf422b053a2');
});
