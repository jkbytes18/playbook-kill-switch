import type { Lang } from '../../i18n/index.ts';
import type { Block } from '../../tools/docx.ts';
import { channels, type ChannelId } from '../channels.ts';
import { fill } from '../client-messages.ts';
import { deadlines, type Deadline } from '../deadlines.ts';
import { clientMessages } from './clients.ts';
import { incidentFinal, incidentInterim, incidentPreliminary, instantNotice, outageReport } from './regulator.ts';
import { activationRecord, csirtNotification, restoreAuthorisation, situationReport, staffAlert, staffClosing, staffGuidance } from './response.ts';
import type { Template } from './types.ts';

/** Every template to fill in, by the group it is shown in (PB-6). The registers are spreadsheets: see downloads.ts. */
export const templateGroups = {
  regulador: ['outage-report', 'incident-preliminary', 'incident-interim', 'incident-final', 'instant-notice'],
  csirts: ['csirt-notification'],
  clientes: ['client-messages'],
  colaboradores: ['staff-alert', 'staff-guidance', 'staff-closing'],
  administracao: ['situation-report'],
  'kill-switch': ['activation-record', 'restore-authorisation'],
} as const;
export type TemplateId = (typeof templateGroups)[keyof typeof templateGroups][number];

export const templates: Record<TemplateId, Template> = {
  'outage-report': outageReport,
  'incident-preliminary': incidentPreliminary,
  'incident-interim': incidentInterim,
  'incident-final': incidentFinal,
  'instant-notice': instantNotice,
  'csirt-notification': csirtNotification,
  'client-messages': clientMessages,
  'staff-alert': staffAlert,
  'staff-guidance': staffGuidance,
  'staff-closing': staffClosing,
  'situation-report': situationReport,
  'activation-record': activationRecord,
  'restore-authorisation': restoreAuthorisation,
};
export const templateIds = Object.keys(templates) as TemplateId[];

export const words = {
  pt: { use: 'Quando usar', prepares: 'Quem prepara', approves: 'Quem aprova', sharing: 'Quem pode ver', deadline: 'Prazo', from: 'Conta desde', channel: 'Canal', open: '[A CONFIRMAR]',
    footer: 'Modelo do Playbook Kill Switch. Recurso independente, não é um documento oficial. As equipas jurídica e de conformidade devem validá-lo antes de o adoptar. Depois de preenchido, é interno. Licença CC BY 4.0.' },
  en: { use: 'When to use', prepares: 'Prepared by', approves: 'Approved by', sharing: 'Who may see it', deadline: 'Deadline', from: 'Counted from', channel: 'Channel', open: '[TO CONFIRM]',
    footer: 'Playbook Kill Switch template. Independent resource, not an official document. The legal and compliance teams must validate it before adopting it. Once filled in, it is internal. Licence CC BY 4.0.' },
} as const;

/** The deadline as one sentence, the same on the page and in the file. */
export const deadlineText = (d: Deadline, lang: Lang): string =>
  `${d.report[lang]}. ${words[lang].deadline}: ${d.limit[lang]}. ${words[lang].from}: ${d.from[lang]}.${d.toConfirm ? ` ${words[lang].open} ${d.toConfirm[lang]}` : ''}`;

/** The address of an official channel, on one or more lines. */
export const channelText = (id: ChannelId, lang: Lang): string => (channels.find((c) => c.id === id)?.contacts ?? []).map((x) => x[lang]).join('\n');

/** The part to fill in, in one language. */
export function contentOf(id: TemplateId, lang: Lang): Block[] {
  const x = (text: { pt: string; en: string }) => fill(text[lang], lang);
  return templates[id].blocks.map((b): Block => {
    if (b.kind === 'fields') return { kind: b.kind, rows: b.rows.map(([l, v]): [string, string] => [x(l), x(v)]) };
    if ('items' in b) return { kind: b.kind, items: b.items.map(x) };
    return { kind: b.kind, text: x(b.text) };
  });
}

/** The Word file: first how to use it, then the part to fill in. */
export function documentOf(id: TemplateId, lang: Lang): Block[] {
  const m = templates[id];
  const w = words[lang];
  return [
    { kind: 'fields', rows: [[w.use, m.use[lang]], [w.prepares, m.prepares[lang]], [w.approves, m.approves[lang]], [w.sharing, m.sharing[lang]],
      ...(m.deadlines.length ? [[w.deadline, m.deadlines.map((d) => deadlineText(deadlines[d], lang)).join('\n')] as [string, string]] : []),
      ...(m.channel ? [[w.channel, channelText(m.channel, lang)] as [string, string]] : [])] },
    ...contentOf(id, lang),
  ];
}
