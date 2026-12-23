/**
 * Every page of the site, in both languages (SPEC section 5).
 * The menu, language switch, hreflang links and checks all read this list.
 *
 * planned: does not exist yet, shown without a link
 * draft:   exists but is unfinished, marked on the page; blocks release
 * ready:   finished in both languages
 */
export type PageStatus = 'planned' | 'draft' | 'ready';
export interface Route {
  readonly pt: string;
  readonly en: string;
  readonly status: PageStatus;
}

export const routes = {
  home: { pt: '/', en: '/en/', status: 'ready' },
  emergency: { pt: '/emergencia', en: '/en/emergency', status: 'draft' },
  aiThreats: { pt: '/ameacas-ia', en: '/en/ai-threats', status: 'planned' },
  killSwitch: { pt: '/kill-switch', en: '/en/kill-switch', status: 'planned' },
  levels: { pt: '/kill-switch/niveis', en: '/en/kill-switch/levels', status: 'planned' },
  registers: { pt: '/kill-switch/registos', en: '/en/kill-switch/registers', status: 'planned' },
  registerExternal: { pt: '/kill-switch/registos/externos', en: '/en/kill-switch/registers/external', status: 'planned' },
  registerInternal: { pt: '/kill-switch/registos/internos', en: '/en/kill-switch/registers/internal', status: 'planned' },
  sequence: { pt: '/kill-switch/sequencia', en: '/en/kill-switch/sequence', status: 'planned' },
  decision: { pt: '/kill-switch/decisao', en: '/en/kill-switch/decision', status: 'planned' },
  reduceTime: { pt: '/kill-switch/reduzir-tempo', en: '/en/kill-switch/reduce-time', status: 'planned' },
  protect: { pt: '/kill-switch/proteger', en: '/en/kill-switch/protect', status: 'planned' },
  restore: { pt: '/kill-switch/restaurar', en: '/en/kill-switch/restore', status: 'planned' },
  examples: { pt: '/kill-switch/exemplos', en: '/en/kill-switch/examples', status: 'planned' },
  response: { pt: '/resposta', en: '/en/response', status: 'planned' },
  preparation: { pt: '/resposta/preparacao', en: '/en/response/preparation', status: 'planned' },
  detectionAnalysis: { pt: '/resposta/deteccao-analise', en: '/en/response/detection-analysis', status: 'planned' },
  containment: { pt: '/resposta/contencao-erradicacao-recuperacao', en: '/en/response/containment-eradication-recovery', status: 'planned' },
  postIncident: { pt: '/resposta/pos-incidente', en: '/en/response/post-incident', status: 'planned' },
  roles: { pt: '/funcoes', en: '/en/roles', status: 'planned' },
  notifications: { pt: '/notificacoes', en: '/en/notifications', status: 'planned' },
  clientCommunication: { pt: '/comunicacao-clientes', en: '/en/client-communication', status: 'planned' },
  templates: { pt: '/modelos', en: '/en/templates', status: 'planned' },
  shareAlert: { pt: '/reportar', en: '/en/share-alert', status: 'planned' },
  exercises: { pt: '/exercicios', en: '/en/exercises', status: 'planned' },
  implement: { pt: '/implementar', en: '/en/implement', status: 'planned' },
  resources: { pt: '/recursos', en: '/en/resources', status: 'planned' },
  privacy: { pt: '/privacidade', en: '/en/privacy', status: 'planned' },
} as const satisfies Record<string, Route>;

export type PageId = keyof typeof routes;
export const pageIds = Object.keys(routes) as PageId[];
