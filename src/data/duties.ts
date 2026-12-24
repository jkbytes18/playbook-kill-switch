import { t, type Duty } from './types.ts';

/** Reporting duties that a shutdown, or the incident behind it, may trigger. Facts from docs/RESEARCH.md. */
export const duties: Record<string, Duty> = {
  'payment-outage': {
    name: t('Indisponibilidade de pagamentos electrónicos', 'Electronic payment outage'),
    short: t('Pagamentos parados', 'Payment outage'),
    when: t('Serviço de pagamento electrónico indisponível por mais de 10 minutos', 'Electronic payment service unavailable for more than 10 minutes'),
    deadline: t(
      'Ao Banco de Moçambique: relatório preliminar em 15 minutos e intermédio em 60 minutos, contados do início',
      'To Banco de Moçambique: preliminary report within 15 minutes and interim within 60 minutes, counted from the start',
    ),
    outageOver: 10,
    reports: [{ name: t('Relatório preliminar', 'Preliminary report'), minutes: 15 }, { name: t('Relatório intermédio', 'Interim report'), minutes: 60 }],
    sources: ['L-04', 'L-05'],
    toConfirm: t(
      'O texto não prevê excepção para uma suspensão deliberada. Assuma que também conta.',
      'The text makes no exception for a deliberate suspension. Assume that it counts too.',
    ),
  },
  'incident-24h': {
    name: t('Incidente tecnológico ou cibernético', 'Technology or cyber incident'),
    short: t('Incidente', 'Incident'),
    when: t('Incidente de gravidade média, alta ou crítica', 'Incident of medium, high or critical severity'),
    deadline: t(
      'Ao Banco de Moçambique: relatório preliminar em 24 horas, contadas da ocorrência',
      'To Banco de Moçambique: preliminary report within 24 hours, counted from the occurrence',
    ),
    outageOver: null,
    reports: [{ name: t('Relatório preliminar', 'Preliminary report'), minutes: 1440 }],
    sources: ['L-02'],
    toConfirm: null,
  },
  'instant-payments': {
    name: t('Indisponibilidade dos pagamentos instantâneos', 'Instant payments outage'),
    short: t('Pagamentos instantâneos', 'Instant payments'),
    when: t('Interrupção não planeada superior a 30 minutos', 'Unplanned outage longer than 30 minutes'),
    deadline: t('À entidade gestora e aos clientes. O aviso não indica um prazo', 'To the managing entity and to clients. The notice gives no deadline'),
    outageOver: 30,
    reports: [],
    sources: ['L-06'],
    toConfirm: null,
  },
  'national-csirt': {
    name: t('Notificação ao CSIRT sectorial e ao CSIRT Nacional', 'Notification to the sector and National CSIRTs'),
    short: t('CSIRT sectorial e Nacional', 'Sector and National CSIRTs'),
    when: t('Incidente cibernético com impacto significativo', 'Cyber incident with a significant impact'),
    deadline: t('Prazo a fixar pela Autoridade Nacional de Segurança Cibernética', 'Deadline to be set by the National Cybersecurity Authority'),
    outageOver: null,
    reports: [],
    sources: ['L-07'],
    toConfirm: t('Não foi encontrado nenhum prazo publicado.', 'No published deadline was found.'),
  },
};
