import type { boardModel, escalation, legalDuties, lines, mandateParts, mandates, riskAcceptance, segregation } from '../../src/data/governance.ts';
import type { Activity, Role } from '../../src/data/roles.ts';
import { textSchema, type Text } from '../../src/data/types.ts';

/** The governance model (GOV-1 to GOV-8), with everything that must agree with it. */
export interface GovernanceData {
  roles: Record<string, Role>;
  raci: Activity[];
  lines: typeof lines;
  legalDuties: typeof legalDuties;
  boardModel: typeof boardModel;
  mandateParts: typeof mandateParts;
  mandates: typeof mandates;
  escalation: typeof escalation;
  segregation: typeof segregation;
  riskAcceptance: typeof riskAcceptance;
  sourceIds: string[];
  /** Pairs that must name the same people: a notification and its template. */
  documents: { name: string; notification: { responsible: Text; approver: Text }; template: { prepares: Text; approves: Text } }[];
}

/** Finds the notification and the template of each pair. An unknown id gives empty texts, which do not match. */
export function pairDocuments(
  pairs: [string, string][],
  notifications: { id: string; responsible: Text; approver: Text }[],
  templates: Record<string, { prepares: Text; approves: Text }>,
): GovernanceData['documents'] {
  const none = { pt: '', en: '' };
  const missing = { pt: 'missing', en: 'missing' };
  return pairs.map(([n, m]) => ({
    name: `${n} and ${m}`,
    notification: notifications.find((x) => x.id === n) ?? { responsible: none, approver: none },
    template: Object.hasOwn(templates, m) ? templates[m] ?? { prepares: missing, approves: missing } : { prepares: missing, approves: missing },
  }));
}

const ok = (x: unknown): boolean => textSchema.safeParse(x).success;

export function governanceProblems(d: GovernanceData): string[] {
  const problems: string[] = [];
  const known = (at: string, ids: string[]) => { for (const id of ids) if (!Object.hasOwn(d.roles, id)) problems.push(`${at}: unknown role ${id}`); };

  for (const [id, r] of Object.entries(d.roles)) if (!Object.hasOwn(d.lines, r.line)) problems.push(`role ${id}: no line`);
  for (const id of Object.keys(d.lines)) if (!Object.values(d.roles).some((r) => r.line === id)) problems.push(`line ${id}: no roles`);
  for (const x of Object.values(d.lines)) if (!ok(x.name) || !ok(x.does)) problems.push('line: text missing');

  for (const x of d.raci) {
    const role = Object.hasOwn(d.roles, x.a) ? d.roles[x.a] : undefined;
    if (role && role.answersFor === null) problems.push(`raci "${x.activity.en}": ${x.a} answers for nothing`);
  }

  for (const [who, mandate] of Object.entries(d.mandates)) {
    for (const part of d.mandateParts) {
      const x = (mandate as Partial<typeof mandate>)[part];
      if (!x || !ok(x.executive) || !ok(x.delegated)) problems.push(`mandate ${who}: ${part} is missing`);
    }
  }

  // A legal duty always says which article and whose duty it is, and never uses words that the text does not have.
  for (const x of d.legalDuties) {
    const at = `legal duty "${x.article.en}"`;
    if (!/^((?:Lei|Aviso) n\.º \d+\/(?:GBM\/)?\d{4}, a|A)rtigo \d+/.test(x.article.pt) || !/\d/.test(x.article.en)) problems.push(`${at}: no article`);
    if (!ok(x.duty)) problems.push(`${at}: text missing`);
    if (!d.sourceIds.includes(x.source)) problems.push(`${at}: unknown source ${x.source}`);
    if (/\b(CISO|CIO|RACI|kill switch)\b|três linhas|three lines/i.test(`${x.duty.pt} ${x.duty.en}`)) problems.push(`${at}: uses a term that the law does not use`);
  }
  if (d.boardModel.length === 0 || !d.boardModel.every(ok)) problems.push('board: text missing');

  for (const x of d.escalation) {
    known(`escalation "${x.trigger.en}"`, [x.from, ...x.to]);
    if (x.to.length === 0 || x.to.includes(x.from) || !ok(x.trigger) || !ok(x.when)) problems.push(`escalation "${x.trigger.en}": incomplete`);
  }
  for (const x of d.segregation) {
    const at = `segregation "${x.one.en}"`;
    known(at, [...x.oneRoles, ...x.otherRoles]);
    for (const id of x.oneRoles) if (x.otherRoles.includes(id)) problems.push(`${at}: ${id} is on both sides`);
    if (x.oneRoles.length === 0 || x.otherRoles.length === 0 || ![x.one, x.other, x.safeguard].every(ok)) problems.push(`${at}: incomplete`);
  }
  for (const x of d.riskAcceptance) {
    known(`risk "${x.risk.en}"`, [x.decides, ...x.opinion]);
    if (x.opinion.length === 0 || x.opinion.includes(x.decides)) problems.push(`risk "${x.risk.en}": needs an opinion from someone else`);
  }
  for (const { name, notification: n, template: m } of d.documents) {
    if (n.responsible.pt !== m.prepares.pt || n.responsible.en !== m.prepares.en) problems.push(`${name}: the template and the notification table name different preparers`);
    if (n.approver.pt !== m.approves.pt || n.approver.en !== m.approves.en) problems.push(`${name}: the template and the notification table name different approvers`);
  }
  return problems;
}
