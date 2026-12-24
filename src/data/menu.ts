import type { PageId } from './routes.ts';

/** The menu, in groups. With home, search and the emergency page it must hold every page; a test checks it. */
export const menuGroups = {
  act: ['notifications', 'clientCommunication', 'templates'],
  killSwitch: ['killSwitch', 'levels', 'decision', 'sequence', 'registers', 'registerExternal', 'registerInternal', 'reduceTime', 'protect', 'restore', 'examples'],
  response: ['response', 'preparation', 'detectionAnalysis', 'containment', 'postIncident', 'roles'],
  learn: ['aiThreats', 'maps', 'exercises', 'implement', 'resources', 'privacy'],
} as const satisfies Record<string, readonly PageId[]>;
export type MenuGroup = keyof typeof menuGroups;
export const menuTop = ['home', 'shareAlert', 'search'] as const satisfies readonly PageId[];

/** Always in the bar on a computer. The ones marked "more" need a wider screen. */
export const barLinks: { id: PageId; more: boolean }[] = [
  { id: 'killSwitch', more: false }, { id: 'response', more: false }, { id: 'notifications', more: true }, { id: 'templates', more: true }, { id: 'maps', more: true }, { id: 'shareAlert', more: false },
];
