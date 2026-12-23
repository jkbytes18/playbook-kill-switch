import type { PageId } from './routes.ts';

/** Pages that do not offer to share themselves: next to the alert tool, a second share button could be taken for the first (REP-4). */
export const notShared: readonly PageId[] = ['shareAlert', 'search'];

/** Opens WhatsApp with the title and the public address of a page (NAV-3). Never used for anything a person typed. */
export const whatsAppShare = (title: string, address: string): string => `https://wa.me/?text=${encodeURIComponent(`${title}\n${address}`)}`;
