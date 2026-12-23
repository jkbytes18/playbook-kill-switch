import { cardSchema, endpointSchema, sequenceIds, textSchema, type Duty, type Endpoint, type ShutdownCard, type Source, type Text, type Threat } from '../../src/data/types.ts';

export interface Data {
  endpoints: Endpoint[];
  cards: ShutdownCard[];
  pendingCards: string[];
  groups: Record<string, Text>;
  threats: Record<string, Threat>;
  duties: Record<string, Duty>;
  sources: Record<string, Source>;
}

/** Reserved names and documentation ranges only (REG-5). */
export function isReservedAddress(address: string): boolean {
  const host = address.trim().replace(/^https:\/\//, '').replace(/\/\d+$/, '');
  return /^(?:[a-z0-9-]+\.)+(?:example|invalid)$/.test(host)
    || /^(?:192\.0\.2|198\.51\.100|203\.0\.113)\.(?:\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])$/.test(host)
    || /^2001:db8:[0-9a-f:]*$/.test(host);
}

/** Text that looks like a real address, domain or telephone number. */
const looksReal = /\b\d{1,3}(?:\.\d{1,3}){3}\b|\bhttps?:|\b[a-z0-9-]+\.(?:com|net|org|mz|io|pt)\b|@[a-z]|\+?\d[\d ]{6,}\d/i;

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(texts) : [];
}

/** All the rules of REG-4 and REG-5, as a list of problems. Empty means valid. */
export function validateData(d: Data): string[] {
  const problems: string[] = [];
  const shape = (where: string, result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) => {
    for (const i of result.error?.issues ?? []) problems.push(`${where}.${i.path.join('.')}: ${i.message}`);
  };
  const byId = new Map(d.endpoints.map((e) => [e.id, e]));
  const cardIds = d.cards.map((c) => c.id);

  for (const list of [d.endpoints.map((e) => e.id), cardIds, d.pendingCards]) {
    for (const id of new Set(list.filter((x, i) => list.indexOf(x) !== i))) problems.push(`used twice: ${id}`);
  }
  for (const e of d.endpoints) {
    shape(e.id, endpointSchema.safeParse(e));
    if (e.id.startsWith('EXT') !== (e.register === 'external')) problems.push(`${e.id}: id does not match the register`);
    if ((e.zone === 'internal') !== (e.register === 'internal')) problems.push(`${e.id}: zone does not match the register`);
    if (!Object.hasOwn(d.groups, e.group)) problems.push(`${e.id}: unknown group ${e.group}`);
    if (!cardIds.includes(e.group) && !d.pendingCards.includes(e.group)) problems.push(`${e.id}: no shutdown card for ${e.group}`);
    for (const id of e.aiAttacks) if (!Object.hasOwn(d.threats, id)) problems.push(`${e.id}: unknown attack ${id}`);
    for (const id of e.reportingDuties) if (!Object.hasOwn(d.duties, id)) problems.push(`${e.id}: unknown reporting duty ${id}`);
    for (const id of e.needs) {
      const other = byId.get(id);
      if (!other) problems.push(`${e.id}: unknown dependency ${id}`);
      // Also rules out circular dependencies.
      else if (other.restoreOrder >= e.restoreOrder) problems.push(`${e.id}: must be restored after ${id}`);
    }
    const expected = d.endpoints.filter((o) => o.needs.includes(e.id)).map((o) => o.id);
    if (expected.join() !== e.neededBy.join()) problems.push(`${e.id}: neededBy does not match the dependencies`);
    const untested = e.testResult === 'not-tested';
    if (untested !== (e.measuredMinutes === null) || untested !== (e.lastTest === null)) problems.push(`${e.id}: test date, time and result disagree`);
    if (e.measuredMinutes !== null) {
      if (e.testResult === 'pass' && e.measuredMinutes > e.targetMinutes) problems.push(`${e.id}: passed but slower than the target`);
      if (e.testResult === 'partial' && e.measuredMinutes <= e.targetMinutes) problems.push(`${e.id}: marked late but within the target`);
    }
    for (const a of e.address.split(',')) if (!isReservedAddress(a)) problems.push(`${e.id}: address is not reserved for examples`);
    // The address and dates have their own checks above.
    if (texts({ ...e, address: '', lastReview: '', lastTest: '' }).some((s) => looksReal.test(s))) problems.push(`${e.id}: text looks like a real address or number`);
  }
  for (const c of d.cards) {
    shape(`card ${c.id}`, cardSchema.safeParse(c));
    if (!d.endpoints.some((e) => e.group === c.id)) problems.push(`card ${c.id}: no endpoint uses it`);
    if (d.pendingCards.includes(c.id)) problems.push(`card ${c.id}: written but still listed as pending`);
    if (texts(c).some((s) => looksReal.test(s))) problems.push(`card ${c.id}: text looks like a real address or number`);
  }
  for (const id of d.pendingCards) if (!d.endpoints.some((e) => e.group === id)) problems.push(`pending card ${id}: no endpoint uses it`);
  for (const [id, name] of Object.entries(d.groups)) {
    shape(`group ${id}`, textSchema.safeParse(name));
    if (!d.endpoints.some((e) => e.group === id)) problems.push(`group ${id}: no endpoint uses it`);
  }
  for (const [id, x] of Object.entries(d.threats)) {
    shape(`threat ${id}`, textSchema.safeParse(x.name));
    for (const s of [...x.first, ...x.ifSpreading]) if (!sequenceIds.includes(s)) problems.push(`threat ${id}: unknown sequence group`);
    if (x.first.some((s) => x.ifSpreading.includes(s))) problems.push(`threat ${id}: a sequence group appears twice`);
  }
  for (const [id, x] of Object.entries(d.duties)) {
    for (const part of [x.name, x.when, x.deadline]) shape(`duty ${id}`, textSchema.safeParse(part));
    if (x.sources.length === 0) problems.push(`duty ${id}: has no source`);
  }
  const cited = [...Object.values(d.threats), ...Object.values(d.duties)].flatMap((x) => x.sources);
  for (const id of new Set(cited)) if (!Object.hasOwn(d.sources, id)) problems.push(`unknown source ${id}`);
  for (const [id, s] of Object.entries(d.sources)) {
    if (!cited.includes(id)) problems.push(`source ${id}: not cited anywhere`);
    if (!s.url.startsWith('https://') || !s.title || !s.publisher || !/^\d{4}(-\d\d){0,2}$/.test(s.date) || !/^\d{4}-\d\d-\d\d$/.test(s.checked)) problems.push(`source ${id}: incomplete`);
  }
  return problems;
}
