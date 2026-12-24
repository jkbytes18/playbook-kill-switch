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
  aiThreats: ['T-10', 'T-01', 'T-03', 'T-06', 'T-09'],
  response: ['F-01', 'F-02'],
  preparation: ['L-01'],
  detectionAnalysis: ['L-02', 'L-01'],
  containment: ['L-02', 'L-01', 'P-02'],
  postIncident: ['L-01', 'L-02', 'L-03'],
  roles: ['L-01', 'L-02', 'L-07', 'F-18', 'F-19'],
  exercises: ['L-01'],
  implement: ['L-13', 'L-01', 'F-19'],
  examples: ['L-02', 'L-04', 'L-05'],
};
