import type { ChannelId } from '../channels.ts';
import type { DeadlineId } from '../deadlines.ts';
import { t, type Text } from '../types.ts';

export type TextBlock =
  | { kind: 'heading' | 'subheading' | 'text'; text: Text }
  | { kind: 'list' | 'numbered' | 'checks'; items: Text[] }
  | { kind: 'fields'; rows: [label: Text, value: Text][] };

/** A template to fill in (PB-6). Written once; the page, the copied text and the Word file all come from it. */
export interface Template {
  title: Text;
  file: Text;
  use: Text;
  /** Who fills it in, and who approves it before it is sent. */
  prepares: Text;
  approves: Text;
  /** Who may read it once filled in. */
  sharing: Text;
  deadlines: DeadlineId[];
  /** Where to send it, if there is one official channel. */
  channel?: ChannelId;
  blocks: TextBlock[];
}

export const h = (pt: string, en: string): TextBlock => ({ kind: 'heading', text: t(pt, en) });
export const sub = (pt: string, en: string): TextBlock => ({ kind: 'subheading', text: t(pt, en) });
export const p = (pt: string, en: string): TextBlock => ({ kind: 'text', text: t(pt, en) });
export const list = (...items: Text[]): TextBlock => ({ kind: 'list', items });
export const numbered = (...items: Text[]): TextBlock => ({ kind: 'numbered', items });
export const checks = (...items: Text[]): TextBlock => ({ kind: 'checks', items });
export const fields = (...rows: [Text, Text][]): TextBlock => ({ kind: 'fields', rows });
export const f = (pt: string, en: string, ptValue: string, enValue: string): [Text, Text] => [t(pt, en), t(ptValue, enValue)];
/** A field answered by ticking options. Options are separated by "|". */
export const pick = (pt: string, en: string, ptOptions: string, enOptions: string): [Text, Text] => {
  const boxes = (s: string) => s.split('|').map((o) => `☐ ${o.trim()}`).join('\n');
  return [t(pt, en), t(boxes(ptOptions), boxes(enOptions))];
};
