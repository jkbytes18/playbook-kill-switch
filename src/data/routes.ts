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
  emergency: { pt: '/emergencia', en: '/en/emergency', status: 'ready' },
  aiThreats: { pt: '/ameacas-ia', en: '/en/ai-threats', status: 'ready' },
  killSwitch: { pt: '/kill-switch', en: '/en/kill-switch', status: 'ready' },
  levels: { pt: '/kill-switch/niveis', en: '/en/kill-switch/levels', status: 'ready' },
  registers: { pt: '/kill-switch/registos', en: '/en/kill-switch/registers', status: 'ready' },
  registerExternal: { pt: '/kill-switch/registos/externos', en: '/en/kill-switch/registers/external', status: 'ready' },
  registerInternal: { pt: '/kill-switch/registos/internos', en: '/en/kill-switch/registers/internal', status: 'ready' },
  sequence: { pt: '/kill-switch/sequencia', en: '/en/kill-switch/sequence', status: 'ready' },
  decision: { pt: '/kill-switch/decisao', en: '/en/kill-switch/decision', status: 'ready' },
  reduceTime: { pt: '/kill-switch/reduzir-tempo', en: '/en/kill-switch/reduce-time', status: 'ready' },
  protect: { pt: '/kill-switch/proteger', en: '/en/kill-switch/protect', status: 'ready' },
  restore: { pt: '/kill-switch/restaurar', en: '/en/kill-switch/restore', status: 'ready' },
  examples: { pt: '/kill-switch/exemplos', en: '/en/kill-switch/examples', status: 'ready' },
  response: { pt: '/resposta', en: '/en/response', status: 'ready' },
  preparation: { pt: '/resposta/preparacao', en: '/en/response/preparation', status: 'ready' },
  detectionAnalysis: { pt: '/resposta/deteccao-analise', en: '/en/response/detection-analysis', status: 'ready' },
  containment: { pt: '/resposta/contencao-erradicacao-recuperacao', en: '/en/response/containment-eradication-recovery', status: 'ready' },
  postIncident: { pt: '/resposta/pos-incidente', en: '/en/response/post-incident', status: 'ready' },
  roles: { pt: '/funcoes', en: '/en/roles', status: 'ready' },
  notifications: { pt: '/notificacoes', en: '/en/notifications', status: 'ready' },
  clientCommunication: { pt: '/comunicacao-clientes', en: '/en/client-communication', status: 'ready' },
  templates: { pt: '/modelos', en: '/en/templates', status: 'ready' },
  shareAlert: { pt: '/reportar', en: '/en/share-alert', status: 'ready' },
  maps: { pt: '/mapas', en: '/en/maps', status: 'ready' },
  exercises: { pt: '/exercicios', en: '/en/exercises', status: 'ready' },
  implement: { pt: '/implementar', en: '/en/implement', status: 'ready' },
  resources: { pt: '/recursos', en: '/en/resources', status: 'ready' },
  privacy: { pt: '/privacidade', en: '/en/privacy', status: 'ready' },
  search: { pt: '/pesquisa', en: '/en/search', status: 'ready' },
} as const satisfies Record<string, Route>;

export type PageId = keyof typeof routes;
export const pageIds = Object.keys(routes) as PageId[];
