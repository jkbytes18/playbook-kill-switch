import { clean, defang, hasCard, looksInternal, type Limit } from './text.ts';
import { words, type AlertLang, type Tlp } from './words.ts';

/** Fields where the user types freely. Every one is cleaned, defanged and checked for card numbers (OA-3). */
export const textFields = {
  institution: { max: 60, lines: 1 },
  what: { max: 300, lines: 4 },
  affected: { max: 200, lines: 4 },
  iocs: { max: 600, lines: 15 },
  act: { max: 400, lines: 10 },
  contact: { max: 60, lines: 1 },
  phone: { max: 40, lines: 1 },
} as const satisfies Record<string, Limit>;
export type TextField = keyof typeof textFields;
export const textFieldNames = Object.keys(textFields) as TextField[];

export interface Alert {
  lang: AlertLang;
  drill: boolean;
  /** 0 red, 1 amber, 2 green. */
  severity: number;
  tlp: Tlp;
  /** Position in the list of types, or null if not chosen. */
  type: number | null;
  status: number;
  /** Local date and time, as the browser's date field gives it. */
  when: string;
  /** The next three hold wording from the site's own lists, never typed text. */
  endpoint: '' | 'external' | 'internal';
  interface: string;
  level: string;
  /** Only used when a level from N1 to N5 was activated. */
  activatedAt: string;
  text: Record<TextField, string>;
}

export interface Problem {
  field: TextField | 'type' | 'when';
  /** Missing fields and card numbers stop the alert. An internal detail only warns. */
  kind: 'missing' | 'card' | 'internal';
}

/** What is wrong with the alert. The first item is the first one on the page. */
export function problemsIn(a: Alert): Problem[] {
  const missing: Problem[] = [];
  if (!a.text.institution) missing.push({ field: 'institution', kind: 'missing' });
  if (!stamp(a.when)) missing.push({ field: 'when', kind: 'missing' });
  if (a.type === null) missing.push({ field: 'type', kind: 'missing' });
  const found = (kind: 'card' | 'internal', test: (s: string) => boolean): Problem[] =>
    textFieldNames.filter((f) => test(a.text[f])).map((field) => ({ field, kind }));
  return [...found('card', hasCard), ...missing, ...found('internal', looksInternal)];
}
export const blocks = (p: Problem): boolean => p.kind !== 'internal';

export const cleanField = (field: TextField, value: string): string => clean(value, textFields[field]);

/** "2026-12-23T19:05" becomes "23/12/2026 19:05". Anything else becomes an empty text. */
export function stamp(value: string): string {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}` : '';
}

export interface Row {
  icon: string;
  label: string;
  value: string;
}
export interface Content {
  drill: string;
  drillNote: string;
  title: string;
  means: string;
  /** Institution, then date and time. */
  origin: string[];
  tlp: Tlp;
  tlpMeans: string;
  rows: Row[];
  confirm: string;
  notice: string;
}

/** Everything the alert says, safe to show. The image and the copied text both use only this. */
export function contentOf(a: Alert): Content {
  const w = words[a.lang];
  const t = (f: TextField) => defang(cleanField(f, a.text[f]));
  const at = stamp(a.activatedAt);
  const type = a.type === null ? w.noType : (w.types[a.type] ?? w.noType);
  const rows: Row[] = [
    { icon: '⚠️', label: w.labels.incident, value: [type, t('what')].filter(Boolean).join(': ') },
    { icon: '🎯', label: w.labels.affected, value: t('affected') },
    { icon: '🔌', label: w.labels.interface, value: [a.interface, a.endpoint && w.endpoint[a.endpoint]].filter(Boolean).join(', ') },
    { icon: '⛔', label: w.labels.level, value: [a.level, a.level && at && `${w.activated} ${at}`].filter(Boolean).join(', ') },
    { icon: '📍', label: w.labels.status, value: w.status[a.status] ?? '' },
    { icon: '🔎', label: w.labels.iocs, value: t('iocs') },
    { icon: '🛡️', label: w.labels.act, value: t('act') },
    { icon: '📞', label: w.labels.contact, value: [t('contact'), t('phone')].filter(Boolean).join(', ') },
  ];
  return {
    drill: a.drill ? w.drill : '',
    drillNote: a.drill ? w.drillNote : '',
    title: `${w.head}: ${(w.severity[a.severity] ?? '').toUpperCase()}`,
    means: w.severityMeans[a.severity] ?? '',
    origin: [t('institution') || w.noInstitution, stamp(a.when)].filter(Boolean),
    tlp: a.tlp,
    tlpMeans: w.tlp[a.tlp],
    rows: rows.filter((r) => r.value),
    confirm: w.confirm,
    notice: w.notice,
  };
}

const dot = ['🔴', '🟡', '🟢'];

/** The message to paste in WhatsApp. Extra lines start with a bullet, so typed text cannot pass for a heading. */
export function messageOf(a: Alert): string {
  const c = contentOf(a);
  const row = (r: Row) => {
    const lines = r.value.split('\n');
    return `${r.icon} *${r.label}:*${lines.length > 1 ? lines.map((l) => `\n• ${l}`).join('') : ` ${r.value}`}`;
  };
  return [
    ...(c.drill ? [`*${c.drill}* ${c.drillNote}`, ''] : []),
    `${dot[a.severity] ?? ''} *${c.title}*`, c.means, c.origin.join(' | '), `*${c.tlp}* ${c.tlpMeans}`, '',
    ...c.rows.map(row), '',
    c.confirm, c.notice, ...(c.drill ? [`*${c.drill}*`] : []),
  ].join('\n');
}

/** The built-in example: a fictional institution, a reserved name and a documentation address (REP-5). */
export function exampleText(lang: AlertLang): Record<TextField, string> {
  const w = words[lang];
  return {
    institution: w.exampleInstitution, what: w.exampleWhat, affected: w.exampleAffected,
    iocs: 'https://portal-falso.example/entrar\n203.0.113.45', act: w.exampleAct, contact: w.exampleContact, phone: '',
  };
}
