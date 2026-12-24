/** Words that appear in the alert itself. The alert can be in a different language from the page. */
export type AlertLang = 'pt' | 'en';

export const tlpIds = ['TLP:RED', 'TLP:AMBER+STRICT', 'TLP:AMBER', 'TLP:GREEN', 'TLP:CLEAR'] as const;
export type Tlp = (typeof tlpIds)[number];

const pt = {
  drill: 'EXERCÍCIO',
  drillNote: 'Isto é um exercício. Não há incidente real.',
  head: 'ALERTA CSIRT',
  severity: ['Vermelho', 'Amarelo', 'Verde'],
  severityMeans: ['Grave ou em propagação: agir já', 'Ameaça credível: verificar hoje', 'Só para informação'],
  tlp: {
    'TLP:RED': 'Só para quem recebeu. Não partilhar.',
    'TLP:AMBER+STRICT': 'Só dentro da sua organização, a quem precisa de saber.',
    'TLP:AMBER': 'Só a sua organização e os clientes dela, a quem precisa de saber.',
    'TLP:GREEN': 'Dentro da comunidade. Não publicar.',
    'TLP:CLEAR': 'Sem limite de partilha.',
  } as Record<Tlp, string>,
  types: ['Phishing', 'Fraude', 'Malware', 'Ransomware', 'DDoS', 'Roubo de dados', 'Acesso não autorizado', 'Abuso de API', 'Ataque com IA', 'Falha de fornecedor', 'Outro'],
  status: ['Activo', 'Contido', 'Resolvido'],
  endpoint: { external: 'externa', internal: 'interna' },
  actions: ['Bloquear os IOCs', 'Aplicar as correcções', 'Repor palavras-passe', 'Monitorizar os registos', 'Alertar os clientes'],
  labels: { incident: 'Incidente', affected: 'Afectado', interface: 'Interface', level: 'Nível', status: 'Estado', iocs: 'IOCs', act: 'Agir já', contact: 'Contacto' },
  activated: 'activado em',
  noInstitution: '[Instituição]',
  noType: '[Tipo de incidente]',
  confirm: 'Qualquer pessoa pode criar um alerta como este. Confirme por um número que já conhece.',
  notice: 'Não substitui a notificação obrigatória.',
  exampleInstitution: 'Instituição Fictícia',
  exampleWhat: 'Página falsa imita o portal e pede o código de confirmação',
  exampleAffected: 'Clientes do canal móvel. Nenhum sistema interno',
  exampleAct: 'Bloquear os IOCs\nMonitorizar os registos',
  exampleContact: 'Responsável de turno (fictício)',
};
export type Words = typeof pt;

const en: Words = {
  drill: 'EXERCISE',
  drillNote: 'This is an exercise. There is no real incident.',
  head: 'CSIRT ALERT',
  severity: ['Red', 'Amber', 'Green'],
  severityMeans: ['Severe or spreading: act now', 'Credible threat: check today', 'For information only'],
  tlp: {
    'TLP:RED': 'Only for the person who received it. Do not share.',
    'TLP:AMBER+STRICT': 'Only inside your organisation, for those who need to know.',
    'TLP:AMBER': 'Only your organisation and its clients, for those who need to know.',
    'TLP:GREEN': 'Within the community. Do not publish.',
    'TLP:CLEAR': 'No limit on sharing.',
  },
  types: ['Phishing', 'Fraud', 'Malware', 'Ransomware', 'DDoS', 'Data theft', 'Unauthorised access', 'API abuse', 'AI-driven attack', 'Vendor failure', 'Other'],
  status: ['Active', 'Contained', 'Resolved'],
  endpoint: { external: 'external', internal: 'internal' },
  actions: ['Block the IOCs', 'Apply the fixes', 'Reset passwords', 'Monitor the logs', 'Alert clients'],
  labels: { incident: 'Incident', affected: 'Affected', interface: 'Endpoint', level: 'Level', status: 'Status', iocs: 'IOCs', act: 'Act now', contact: 'Contact' },
  activated: 'activated on',
  noInstitution: '[Institution]',
  noType: '[Incident type]',
  confirm: 'Anyone can create an alert like this. Confirm on a number you already know.',
  notice: 'Does not replace mandatory notification.',
  exampleInstitution: 'Fictional Institution',
  exampleWhat: 'Fake page imitates the portal and asks for the confirmation code',
  exampleAffected: 'Mobile channel clients. No internal systems',
  exampleAct: 'Block the IOCs\nMonitor the logs',
  exampleContact: 'On-duty lead (fictional)',
};
export const words: Record<AlertLang, Words> = { pt, en };
