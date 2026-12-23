import { t, type Duty } from './types.ts';

/** Reporting duties that a shutdown, or the incident behind it, may trigger. Facts from docs/RESEARCH.md. */
export const duties: Record<string, Duty> = {
  'payment-outage': {
    name: t('Indisponibilidade de pagamentos electrónicos', 'Electronic payment outage'),
    when: t('Serviço de pagamento electrónico indisponível por mais de 10 minutos', 'Electronic payment service unavailable for more than 10 minutes'),
    deadline: t(
      'Ao Banco de Moçambique: relatório preliminar em 15 minutos e intercalar em 60 minutos, contados do início',
      'To Banco de Moçambique: preliminary report within 15 minutes and interim within 60 minutes, counted from the start',
    ),
    sources: ['L-04', 'L-05'],
    toConfirm: t(
      'O texto não prevê excepção para um corte deliberado. Assuma que também conta.',
      'The text makes no exception for a deliberate shutdown. Assume that it counts too.',
    ),
  },
  'incident-24h': {
    name: t('Incidente tecnológico ou cibernético', 'Technology or cyber incident'),
    when: t('Incidente de gravidade média, alta ou crítica', 'Incident of medium, high or critical severity'),
    deadline: t(
      'Ao Banco de Moçambique: relatório preliminar em 24 horas, contadas da ocorrência',
      'To Banco de Moçambique: preliminary report within 24 hours, counted from the occurrence',
    ),
    sources: ['L-02'],
    toConfirm: null,
  },
  'instant-payments': {
    name: t('Indisponibilidade dos pagamentos instantâneos', 'Instant payments outage'),
    when: t('Interrupção não planeada superior a 30 minutos', 'Unplanned outage longer than 30 minutes'),
    deadline: t('À entidade gestora e aos clientes. O aviso não indica um prazo', 'To the managing entity and to clients. The notice gives no deadline'),
    sources: ['L-06'],
    toConfirm: null,
  },
  'national-csirt': {
    name: t('Notificação ao CSIRT sectorial e ao CSIRT Nacional', 'Notification to the sector and National CSIRT'),
    when: t('Incidente cibernético abrangido pela lei', 'Cyber incident covered by the law'),
    deadline: t('Prazo por definir em regulamento', 'Deadline to be set by regulation'),
    sources: ['L-07'],
    toConfirm: t('O regulamento da lei ainda não foi encontrado.', 'The regulation of the law has not been found yet.'),
  },
};
