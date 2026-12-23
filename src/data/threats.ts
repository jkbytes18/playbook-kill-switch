import { t, type Threat } from './types.ts';

/** Attack types (RES-1) and the sequence matrix (SEQ-4). The matrix is our recommendation, not taken from a source. */
export const threats: Record<string, Threat> = {
  'vulnerability-exploitation': {
    name: t('Exploração automática de vulnerabilidades', 'Automated vulnerability exploitation'),
    sources: ['T-01'], first: ['S0', 'S2'], ifSpreading: ['S3', 'S4', 'S5', 'S6'],
  },
  'autonomous-agents': {
    name: t('Agentes de intrusão autónomos', 'Autonomous intrusion agents'),
    sources: ['T-01', 'T-03'], first: ['S0', 'S1', 'S2', 'S3'], ifSpreading: ['S4', 'S5', 'S6'],
  },
  'adaptive-malware': {
    name: t('Malware adaptativo', 'Adaptive malware'),
    sources: ['T-03'], first: ['S0', 'S1', 'S3'], ifSpreading: ['S2', 'S4', 'S5', 'S6'],
  },
  'deepfake-fraud': {
    name: t('Fraude com voz ou vídeo falsos (deepfake)', 'Deepfake voice and video fraud'),
    sources: ['T-06'], first: ['S0', 'S1'], ifSpreading: ['S2', 'S4'],
  },
  'ai-phishing': {
    name: t('Phishing escrito por IA', 'AI-written phishing'),
    sources: ['T-06'], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3'],
  },
  'credential-attacks': {
    name: t('Ataques a credenciais em grande escala', 'Credential attacks at scale'),
    // The only source found was second-hand, so none is cited.
    sources: [], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3', 'S4'],
  },
  'ai-system-attacks': {
    name: t('Ataques aos sistemas de IA da Instituição', "Attacks on the Institution's own AI systems"),
    sources: ['T-09'], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3', 'S5'],
  },
};
