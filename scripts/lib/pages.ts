import { cutPoints } from '../../src/data/map.ts';
import type { calendar, plan, results, scenarios, selfAssessment } from '../../src/data/exercises.ts';
import type { furtherReading } from '../../src/data/further.ts';
import type { glossary } from '../../src/data/glossary.ts';
import type { openPoints } from '../../src/data/open-points.ts';
import type { incidentFlow, phases, severity, tools } from '../../src/data/response.ts';
import { pageIds, type PageId } from '../../src/data/routes.ts';
import type { Activity, Role } from '../../src/data/roles.ts';
import { textSchema, type Threat } from '../../src/data/types.ts';

/** Data behind the pages of milestone 6. */
export interface PageData {
  glossary: typeof glossary;
  roles: Record<string, Role>;
  raci: (Omit<Activity, 'a' | 'r' | 'c' | 'i'> & { a: string; r: string[]; c: string[]; i: string[] })[];
  scenarios: typeof scenarios;
  calendar: typeof calendar;
  plan: typeof plan;
  selfAssessment: typeof selfAssessment;
  results: typeof results;
  openPoints: typeof openPoints;
  phases: typeof phases;
  incidentFlow: typeof incidentFlow;
  severity: typeof severity;
  tools: typeof tools;
  furtherReading: typeof furtherReading;
  threats: Record<string, Threat>;
  cardIds: string[];
}

const repeated = (list: string[]): string[] => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];

/** Every { pt, en } pair inside a value, however deep. */
function pairs(value: unknown, at: string): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [];
  if ('pt' in value || 'en' in value) return [[at, value]];
  return Object.entries(value).flatMap(([k, v]) => pairs(v, `${at}.${k}`));
}

export function pageProblems(d: PageData): string[] {
  const problems: string[] = [];
  const { cardIds, threats, ...own } = d;
  for (const [at, value] of [...pairs(own, 'data'), ...pairs(threats, 'threats')]) if (!textSchema.safeParse(value).success) problems.push(`${at}: text missing in one language`);
  const known = (at: string, ids: string[]) => { for (const id of ids) if (!cardIds.includes(id)) problems.push(`${at}: unknown card ${id}`); };
  const pages = (at: string, ids: (PageId | undefined)[]) => { for (const id of ids) if (id && !pageIds.includes(id)) problems.push(`${at}: unknown page ${id}`); };

  for (const x of repeated(d.glossary.map((g) => g.id))) problems.push(`glossary: used twice: ${x}`);
  for (const lang of ['pt', 'en'] as const) for (const x of repeated(d.glossary.map((g) => (g.term[lang] as string | undefined ?? '').toLowerCase()))) problems.push(`glossary: term used twice: ${x}`);
  for (const [id, x] of Object.entries(threats)) {
    known(`threat ${id}`, x.cards);
    if (x.cards.length === 0 || x.signs.length < 2) problems.push(`threat ${id}: needs a card and at least two signs`);
  }
  for (const p of cutPoints) known('map', p.cards);

  const used = new Set<string>();
  for (const x of d.raci) {
    const all = [x.a, ...x.r, ...x.c, ...x.i];
    const at = `raci "${x.activity.en}"`;
    for (const id of all) { used.add(id); if (!Object.hasOwn(d.roles, id)) problems.push(`${at}: unknown role ${id}`); }
    for (const id of repeated(all)) problems.push(`${at}: ${id} appears twice`);
    if ((x.r.length === 0) !== (x.own === true)) problems.push(`${at}: nobody does the work`);
  }
  for (const id of Object.keys(d.roles)) if (!used.has(id)) problems.push(`role ${id}: not in the RACI matrix`);

  if (d.scenarios.length !== 3) problems.push('scenarios: PB-7 asks for three');
  for (const s of d.scenarios) {
    known(`scenario ${s.id}`, s.cards);
    for (const id of s.threats) if (!Object.hasOwn(threats, id)) problems.push(`scenario ${s.id}: unknown attack ${id}`);
    if (s.events.some((e, i) => i > 0 && e.minute <= (s.events[i - 1]?.minute ?? 0))) problems.push(`scenario ${s.id}: times out of order`);
  }
  pages('plan', d.plan.flatMap((p) => p.steps.map((s) => s.page)));
  pages('self-assessment', d.selfAssessment.map((q) => q.page));
  pages('phases', d.phases.map((p) => p.page));
  if (d.results[0]?.from !== 0 || d.results.some((r, i) => i > 0 && r.from <= (d.results[i - 1]?.from ?? 0)) || (d.results.at(-1)?.from ?? 0) > d.selfAssessment.length * 2) problems.push('self-assessment: results do not cover every score');
  d.openPoints.forEach((o, i) => { if (o.n !== i + 1) problems.push(`open points: number ${o.n} out of order`); });
  if (d.severity.map((s) => s.rating).join() !== 'critical,high,medium,low') problems.push('severity: the four levels of the regulator are needed, in order');
  if (d.tools.length < 15) problems.push('tools: PB-3 lists fifteen categories');
  for (const f of d.furtherReading) if (!f.url.startsWith('https://') || !f.title || !f.publisher) problems.push(`further reading: incomplete: ${f.title}`);
  return problems;
}
