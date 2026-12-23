import type { PageId } from './routes.ts';

/** Sources shown at the end of a page, besides those cited next to a duty or an attack. */
export const citations: Partial<Record<PageId, string[]>> = {
  killSwitch: ['L-01'],
  decision: ['L-01', 'P-02'],
  reduceTime: ['T-10', 'L-01'],
  restore: ['L-01', 'P-02'],
  shareAlert: ['F-08'],
  clientCommunication: ['L-01'],
  templates: ['L-02', 'L-03', 'L-05'],
  examples: ['L-02', 'L-04', 'L-05'],
};
