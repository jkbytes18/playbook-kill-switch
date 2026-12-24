import { expect, test } from '@playwright/test';
import { governanceProblems, pairDocuments, type GovernanceData } from '../../scripts/lib/governance.ts';
import * as governance from '../../src/data/governance.ts';
import { levels } from '../../src/data/levels.ts';
import { notifications } from '../../src/data/notifications.ts';
import { endpoints } from '../../src/data/registers.ts';
import { raci, roles } from '../../src/data/roles.ts';
import { ownTemplates } from '../../src/data/signoff.ts';
import { sources } from '../../src/data/sources.ts';
import { templates } from '../../src/data/templates/index.ts';

const documents = pairDocuments(ownTemplates, notifications, templates);
const good: GovernanceData = { ...governance, roles, raci, sourceIds: Object.keys(sources), documents };
const first = <T>(list: readonly T[]): T => { const x = list[0]; if (x === undefined) throw new Error('empty'); return x; };
const x = { pt: 'a', en: 'a' };

test('GOV-1 to GOV-8 the real model is valid', () => { expect(governanceProblems(good)).toEqual([]); });

const shortMandate = { ...governance.mandates.cio, escalation: undefined };
const faults: [string, Partial<GovernanceData>, RegExp][] = [
  ['role without a line', { roles: { ...roles, cio: { ...roles.cio, line: 'x' as never } } }, /role cio: no line/],
  ['accountable role that answers for nothing', { raci: [{ ...first(raci), a: 'csirt' }] }, /csirt answers for nothing/],
  ['mandate without one of the five parts', { mandates: { ...governance.mandates, cio: shortMandate as never } }, /mandate cio: escalation is missing/],
  ['legal duty without an article', { legalDuties: [{ ...first(governance.legalDuties), article: x }] }, /no article/],
  ['legal duty without a source', { legalDuties: [{ ...first(governance.legalDuties), source: 'L-99' as never }] }, /unknown source L-99/],
  ['legal duty with a term of our own', { legalDuties: [{ ...first(governance.legalDuties), duty: { pt: 'O CISO responde.', en: 'The CISO answers.' } }] }, /a term that the law does not use/],
  ['pair held by one role', { segregation: [{ ...first(governance.segregation), otherRoles: ['commander'] }] }, /commander is on both sides/],
  ['escalation to nobody', { escalation: [{ ...first(governance.escalation), to: [] }] }, /escalation .*incomplete/],
  ['risk accepted on one\'s own opinion', { riskAcceptance: [{ ...first(governance.riskAcceptance), opinion: ['owner'] }] }, /needs an opinion from someone else/],
  ['template with another approver', { documents: [{ ...first(documents), template: { prepares: first(documents).template.prepares, approves: x } }] }, /name different approvers/],
  ['template that does not exist', { documents: pairDocuments([['bdm-pagamentos', 'x']], notifications, templates) }, /name different preparers/],
];
for (const [name, patch, problem] of faults) test(`GOV-1 to GOV-8 rejects: ${name}`, () => { expect(governanceProblems({ ...good, ...patch }).join('\n')).toMatch(problem); });

test('KS-4 only an executive replaces the executive at N5, and the levels agree with the matrix', () => {
  expect(levels.N5.noReply.en).toMatch(/^The second on-duty executive replaces the first/);
  expect([levels.N1, levels.N2, levels.N3, levels.N4].every((l) => l.accountable.en === roles.cio.name.en)).toBe(true);
  for (const [level, who] of [['N1 or N2', 'cio'], ['N3', 'cio'], ['N4', 'cio'], ['N5 or most sensitive', 'executives']]) {
    expect(raci.find((r) => r.activity.en.includes(`carry out an ${level} isolation`))?.a, level).toBe(who);
  }
});
test('GOV-7 nobody who owns an endpoint also isolates it', () => {
  expect(endpoints.filter((e) => e.executes.en === e.businessOwner.en).map((e) => e.id)).toEqual([]);
});
