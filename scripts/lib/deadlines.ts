import { deadlines } from '../../src/data/deadlines.ts';

const count = /(\d+|cinco|dez|quinze|trinta|five|ten|fifteen|thirty) (dias úteis|working days|business days|dias de calendário|calendar days)/gi;
const report = /(?:preliminar(?:es)?|preliminary)[^.\n]{0,40}?(?:em|within|até|by|:) (\d+) (minutos|minutes|horas|hours)/gi;

/** Readable text of a built page. */
export const pageText = (html: string): string => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// 3 working days is the advance notice of planned maintenance, quoted with its article in notifications.ts.
const days = new Set(['3', ...Object.values(deadlines).flatMap((d) => d.limit.pt.match(/\d+(?= dias úteis)/g) ?? [])]);
const preliminary = new Set(Object.values(deadlines).flatMap((d) => (d.minutes === null ? [] : [d.limit.pt, d.limit.en])));

/** Numbers that look like a reporting deadline but are not in deadlines.ts. */
export function strayDeadlines(text: string): string[] {
  return [
    ...[...text.matchAll(count)].filter((m) => !days.has(m[1] ?? '')).map((m) => m[0]),
    ...[...text.matchAll(report)].filter((m) => !preliminary.has(`${m[1]} ${m[2]?.toLowerCase()}`)).map((m) => m[0]),
  ].map((x) => `deadline that is not in src/data/deadlines.ts: ${x}`);
}

/** Deadlines typed by hand in a content file, right or wrong. */
export const writtenDeadlines = (text: string): string[] =>
  [...[...text.matchAll(count)], ...[...text.matchAll(report)]].map((m) => `deadline typed by hand, use the components instead: ${m[0]}`);
