import { z } from 'astro/zod';

const filled = z.string().trim().min(1);
export const textSchema = z.strictObject({ pt: filled, en: filled });
export type Text = z.infer<typeof textSchema>;

/** Shorthand for a text in both languages, Portuguese first. */
export const t = (pt: string, en: string): Text => ({ pt, en });

export const zones = ['internet', 'client', 'partner', 'internal'] as const;
export const ratings = ['low', 'medium', 'high', 'critical'] as const;
export const levelIds = ['N1', 'N2', 'N3', 'N4', 'N5'] as const;
export const sequenceIds = ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const;
export const approvals = ['automatic', 'human', 'executive'] as const;
export const testResults = ['pass', 'partial', 'fail', 'not-tested'] as const;

const minutes = z.number().int().positive();

/** One line of a register (REG-3). `neededBy` is worked out from `needs`, so the two cannot disagree. */
export const endpointSchema = z.strictObject({
  id: z.string().regex(/^(?:EXT|INT)-\d{3}$/),
  register: z.enum(['external', 'internal']),
  group: filled,
  name: textSchema,
  zone: z.enum(zones),
  environment: textSchema,
  address: filled,
  businessOwner: textSchema,
  technicalOwner: textSchema,
  deputy: textSchema,
  vendor: textSchema.nullable(),
  exposure: textSchema,
  authentication: textSchema,
  dataSensitivity: z.enum(ratings),
  criticality: z.enum(ratings),
  aiAttacks: z.array(filled),
  reportingDuties: z.array(filled),
  needs: z.array(filled),
  neededBy: z.array(filled),
  inFlight: textSchema,
  level: z.enum(levelIds),
  sequence: z.enum(sequenceIds),
  primaryMethod: textSchema,
  alternativeMethod: textSchema,
  console: textSchema,
  authorises: textSchema,
  executes: textSchema,
  approval: z.enum(approvals),
  targetMinutes: minutes,
  verifyOff: textSchema,
  continuity: textSchema,
  restoreOrder: minutes,
  restoreConditions: textSchema,
  lastReview: z.iso.date(),
  lastTest: z.iso.date().nullable(),
  measuredMinutes: minutes.nullable(),
  testResult: z.enum(testResults),
});
export type Endpoint = z.infer<typeof endpointSchema>;
/** `neededBy` comes from the dependencies and `authorises` from the level or the two-person list, so neither can disagree. */
export type EndpointInput = Omit<Endpoint, 'neededBy' | 'authorises'>;

export const cardSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: textSchema,
  summary: textSchema,
  trigger: z.array(textSchema).min(1),
  steps: z.array(textSchema).min(1),
  order: textSchema,
  evidenceFirst: z.array(textSchema).min(1),
  clientImpact: textSchema,
});
export type ShutdownCard = z.infer<typeof cardSchema>;

export interface Source {
  title: string;
  publisher: string;
  url: string;
  /** Date of the document, as precise as the publisher gives it. */
  date: string;
  checked: string;
}
export interface Threat {
  name: Text;
  /** What it does, in one or two sentences, and what the team sees. */
  what: Text;
  signs: Text[];
  /** Shutdown cards to open first. */
  cards: string[];
  sources: string[];
  /** Where to act for this attack: start here, or only if it spreads. A recommendation. */
  first: (typeof sequenceIds)[number][];
  ifSpreading: (typeof sequenceIds)[number][];
}
export interface Duty {
  name: Text;
  /** For the reporting clocks, where space is short. */
  short: Text;
  when: Text;
  deadline: Text;
  /** The duty applies once a payment service has been down for more than this many minutes. */
  outageOver: number | null;
  /** Reports with a fixed limit in minutes, counted from the start. Empty if the text sets none. */
  reports: { name: Text; minutes: number }[];
  sources: string[];
  /** Set when an open point must be shown next to the duty. */
  toConfirm: Text | null;
}

/** One level of cut (KS-2). */
export interface Level {
  scope: Text;
  trigger: Text;
  authority: Text;
  /** Executive accountability (GOV-4). Whoever decides acts under authority delegated in advance. */
  accountable: Text;
  /** Who steps in when that person does not reply. */
  noReply: Text;
  maxMinutes: number;
}
export const stageIds = ['detect', 'triage', 'decide', 'execute', 'verify'] as const;
export type StageId = (typeof stageIds)[number];
/** One stage between detection and confirmed cut (KS-5). */
export interface Stage {
  name: Text;
  minutes: number;
  delay: Text;
  mechanism: Text;
}
/** A minute-by-minute example (KS-9). Minutes count from the first malicious action. */
export interface Example {
  id: string;
  title: Text;
  summary: Text;
  /** When each reporting clock starts, and when the service came back, if it did. */
  clocks: { duty: string; start: number; end: number | null }[];
  steps: {
    minute: number;
    stage: StageId | 'follow-up';
    text: Text;
    endpoints: string[];
    /** Reports sent in this step: the duty and its limit in minutes. */
    sends?: { duty: string; minutes: number }[];
  }[];
}
