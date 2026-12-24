import type { Deadline } from '../../src/data/deadlines.ts';
import type { Notification } from '../../src/data/notifications.ts';
import { channelIds, type Channel } from '../../src/data/channels.ts';
import { cardSchema, endpointSchema, levelIds, sequenceIds, stageIds, textSchema, type Duty, type Endpoint, type Example, type Level, type ShutdownCard, type Stage, type Source, type Text, type Threat } from '../../src/data/types.ts';

export interface Data {
  endpoints: Endpoint[];
  cards: ShutdownCard[];
  pendingCards: string[];
  groups: Record<string, Text>;
  threats: Record<string, Threat>;
  duties: Record<string, Duty>;
  sources: Record<string, Source>;
  levels: Record<string, Level>;
  /** Cuts below N4 that need two people, and who they are. */
  twoPersonCuts: { endpoints: readonly string[]; authority: Text; noReply: Text };
  stages: Record<string, Stage>;
  examples: Example[];
  channels: Channel[];
  deadlines: Record<string, Deadline>;
  notifications: { legal: Notification[]; practice: Notification[] };
  /** Sources cited at the end of each page. */
  citations: Record<string, string[]>;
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

const says = (text: Text, minutes: number) => {
  const [n, pt, en] = minutes >= 120 && minutes % 60 === 0 ? [minutes / 60, 'horas', 'hours'] : [minutes, 'minutos', 'minutes'];
  return new RegExp(`\\b${n} ${pt}\\b`).test(text.pt) && new RegExp(`\\b${n} ${en}\\b`).test(text.en);
};

/** Levels in order, each with all its text, and never a shorter maximum than the level below (KS-2). */
function levelProblems(d: Data): string[] {
  const problems: string[] = [];
  if (Object.keys(d.levels).join() !== levelIds.join()) problems.push('levels: must be N1 to N5, in order');
  if (Object.keys(d.stages).join() !== stageIds.join()) problems.push('stages: missing or out of order');
  for (const v of [d.twoPersonCuts.authority, d.twoPersonCuts.noReply]) if (!textSchema.safeParse(v).success) problems.push('two-person cuts: text missing');
  for (const id of d.twoPersonCuts.endpoints) if (!d.endpoints.some((e) => e.id === id)) problems.push(`two-person cuts: unknown endpoint ${id}`);
  let previous = 0;
  for (const [id, x] of Object.entries(d.levels)) {
    if (![x.scope, x.trigger, x.authority, x.accountable, x.noReply].every((v) => textSchema.safeParse(v).success)) problems.push(`level ${id}: text missing`);
    if (x.maxMinutes < previous) problems.push(`level ${id}: maximum is below the level before`);
    previous = x.maxMinutes;
  }
  return problems;
}

/** Times in order, known interfaces, and reports sent exactly when a duty requires them (KS-9). */
function exampleProblems(d: Data, endpoints: Map<string, Endpoint>): string[] {
  const problems: string[] = [];
  const target = Object.values(d.stages).reduce((sum, s) => sum + s.minutes, 0);
  for (const x of d.examples) {
    const at = `example ${x.id}`;
    const used = x.steps.flatMap((s) => s.endpoints);
    const sends = x.steps.flatMap((s) => (s.sends ?? []).map((r) => ({ ...r, sent: s.minute })));
    for (const v of [x.title, x.summary, ...x.steps.map((s) => s.text)]) if (!textSchema.safeParse(v).success) problems.push(`${at}: text missing in one language`);
    if (texts(x).some((s) => looksReal.test(s))) problems.push(`${at}: text looks like a real address or number`);
    if (x.steps.some((s, i) => s.minute <= (x.steps[i - 1]?.minute ?? -1))) problems.push(`${at}: times are out of order`);
    for (const id of new Set(used)) if (!endpoints.has(id)) problems.push(`${at}: unknown endpoint ${id}`);
    const verified = x.steps.findLast((s) => s.stage === 'verify')?.minute;
    if (verified === undefined || verified > target) problems.push(`${at}: the cut is not confirmed within the ${target} minute target`);
    for (const c of x.clocks) {
      const duty = Object.hasOwn(d.duties, c.duty) ? d.duties[c.duty] : undefined;
      if (!duty || duty.reports.length === 0) { problems.push(`${at}: no reporting clock for ${c.duty}`); continue; }
      for (const m of [c.start, c.end]) if (m !== null && !x.steps.some((s) => s.minute === m)) problems.push(`${at}: clock ${c.duty} starts or stops outside a step`);
      if (!used.some((id) => endpoints.get(id)?.reportingDuties.includes(c.duty))) problems.push(`${at}: no endpoint in it has the duty ${c.duty}`);
      const applies = duty.outageOver === null || c.end === null || c.end - c.start > duty.outageOver;
      for (const r of duty.reports) {
        const sent = sends.filter((s) => s.duty === c.duty && s.minutes === r.minutes);
        if (!applies && sent.length) problems.push(`${at}: ${c.duty} report sent although the duty does not apply`);
        if (applies && sent.length !== 1) problems.push(`${at}: ${c.duty} ${r.minutes} minute report must be sent once`);
        if (sent.some((s) => s.sent < c.start || s.sent > c.start + r.minutes)) problems.push(`${at}: ${c.duty} ${r.minutes} minute report is outside its limit`);
      }
    }
    for (const s of sends) if (!x.clocks.some((c) => c.duty === s.duty) || !d.duties[s.duty]?.reports.some((r) => r.minutes === s.minutes)) problems.push(`${at}: report without a clock: ${s.duty} ${s.minutes}`);
  }
  return problems;
}

/** The limits in deadlines.ts and the clocks in duties.ts must be the same (PB-5). */
function deadlineProblems(d: Data): string[] {
  const problems: string[] = [];
  for (const [id, x] of Object.entries(d.deadlines)) {
    if (![x.recipient, x.report, x.limit, x.from, ...(x.toConfirm ? [x.toConfirm] : [])].every((v) => textSchema.safeParse(v).success)) problems.push(`deadline ${id}: text missing`);
    if (x.sources.length === 0) problems.push(`deadline ${id}: has no source`);
    const duty = x.duty === null ? undefined : d.duties[x.duty];
    if (x.duty !== null && !duty) problems.push(`deadline ${id}: unknown duty ${x.duty}`);
    if (x.minutes !== null && !says(x.limit, x.minutes)) problems.push(`deadline ${id}: the text does not say ${x.minutes} minutes`);
    if (x.minutes !== null && !duty?.reports.some((r) => r.minutes === x.minutes)) problems.push(`deadline ${id}: no clock of ${x.minutes} minutes in the duty`);
  }
  for (const [id, duty] of Object.entries(d.duties)) {
    const own = Object.values(d.deadlines).filter((x) => x.duty === id);
    if (own.length === 0) problems.push(`duty ${id}: has no entry in the deadlines`);
    for (const r of duty.reports) if (!own.some((x) => x.minutes === r.minutes)) problems.push(`duty ${id}: the ${r.minutes} minute report has no entry in the deadlines`);
  }
  const shown = new Set<string>();
  for (const [kind, list] of Object.entries(d.notifications)) {
    for (const n of list) {
      const at = `notification ${n.id}`;
      const own = [n.recipient, n.trigger, n.content, n.responsible, n.approver, n.basis, ...('deadlines' in n.timing ? [] : [n.timing.suggested, n.timing.from]), ...('official' in n.channel ? [] : [n.channel.suggested]), ...(n.toConfirm ? [n.toConfirm] : [])];
      if (!own.every((v) => textSchema.safeParse(v).success)) problems.push(`${at}: text missing`);
      if ('official' in n.channel && !channelIds.includes(n.channel.official)) problems.push(`${at}: unknown channel`);
      if ('deadlines' in n.timing !== (kind === 'legal')) problems.push(`${at}: a legal duty needs a deadline from the list, and good practice may not have one`);
      if (kind === 'legal' && n.sources.length === 0) problems.push(`${at}: has no source`);
      for (const id of 'deadlines' in n.timing ? n.timing.deadlines : []) {
        const x = Object.hasOwn(d.deadlines, id) ? d.deadlines[id] : undefined;
        if (!x) { problems.push(`${at}: unknown deadline ${id}`); continue; }
        shown.add(id);
        const over = x.duty === null ? null : d.duties[x.duty]?.outageOver ?? null;
        if (over !== null && !says(n.trigger, over)) problems.push(`${at}: the trigger does not give the ${over} minute threshold`);
      }
    }
  }
  const ids = Object.values(d.notifications).flat().map((n) => n.id);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) problems.push(`used twice: ${id}`);
  for (const id of Object.keys(d.deadlines)) if (!shown.has(id)) problems.push(`deadline ${id}: not in the notification table`);
  return problems;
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
    // Whoever owns the business risk decides to restore, so they may not be the one who isolates (GOV-7).
    if (e.executes.pt === e.businessOwner.pt) problems.push(`${e.id}: the business owner also carries out the shutdown`);
    if (e.measuredMinutes !== null) {
      if (e.testResult === 'pass' && e.measuredMinutes > e.targetMinutes) problems.push(`${e.id}: passed but slower than the target`);
      if (e.testResult === 'partial' && e.measuredMinutes <= e.targetMinutes) problems.push(`${e.id}: marked late but within the target`);
    }
    const level = Object.hasOwn(d.levels, e.level) ? d.levels[e.level] : undefined;
    if (level) {
      if (e.targetMinutes > level.maxMinutes) problems.push(`${e.id}: target is above the maximum for ${e.level}`);
      const authority = d.twoPersonCuts.endpoints.includes(e.id) ? d.twoPersonCuts.authority : level.authority;
      if (e.authorises.pt !== authority.pt || e.authorises.en !== authority.en) problems.push(`${e.id}: authority does not match ${e.level}`);
    }
    // Automatic cuts: N1, or N2 already tested. N3 and above always need a person (KS-4).
    if (e.approval === 'automatic' && !(e.level === 'N1' || (e.level === 'N2' && e.testResult === 'pass'))) problems.push(`${e.id}: may not be automatic`);
    if ((e.approval === 'executive') !== (e.level === 'N4' || e.level === 'N5' || d.twoPersonCuts.endpoints.includes(e.id))) problems.push(`${e.id}: approval does not match ${e.level}`);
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
    for (const part of [x.name, x.short, x.when, x.deadline]) shape(`duty ${id}`, textSchema.safeParse(part));
    if (x.sources.length === 0) problems.push(`duty ${id}: has no source`);
    // The numbers used by the clocks must be the ones in the text.
    for (const { minutes } of x.reports) if (!says(x.deadline, minutes)) problems.push(`duty ${id}: the text does not give the ${minutes} minute limit`);
    if (x.outageOver !== null && !says(x.when, x.outageOver)) problems.push(`duty ${id}: the text does not give the ${x.outageOver} minute threshold`);
  }
  problems.push(...levelProblems(d), ...exampleProblems(d, byId), ...deadlineProblems(d));
  if (d.channels.map((c) => c.id).sort().join() !== [...channelIds].sort().join()) problems.push('channels: one of each is needed');
  for (const [i, c] of d.channels.entries()) {
    if (![c.name, c.use, ...c.contacts, ...(c.link ? [c.link.name] : []), ...(c.toConfirm ? [c.toConfirm] : [])].every((v) => textSchema.safeParse(v).success)) problems.push(`channel ${i}: text missing`);
    if (c.sources.length === 0 && !c.toConfirm) problems.push(`channel ${i}: has no source`);
  }
  const cited = [...d.channels.flatMap((c) => c.sources), ...[...Object.values(d.deadlines), ...d.notifications.legal, ...d.notifications.practice].flatMap((x) => x.sources), ...[...Object.values(d.threats), ...Object.values(d.duties)].flatMap((x) => x.sources), ...Object.values(d.citations).flat()];
  for (const id of new Set(cited)) if (!Object.hasOwn(d.sources, id)) problems.push(`unknown source ${id}`);
  for (const [id, s] of Object.entries(d.sources)) {
    if (!cited.includes(id)) problems.push(`source ${id}: not cited anywhere`);
    if (!s.url.startsWith('https://') || !s.title || !s.publisher || !/^\d{4}(-\d\d){0,2}$/.test(s.date) || !/^\d{4}-\d\d-\d\d$/.test(s.checked)) problems.push(`source ${id}: incomplete`);
  }
  return problems;
}
