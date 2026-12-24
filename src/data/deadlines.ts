import { t, type Text } from './types.ts';

/**
 * Every reporting deadline set by law or by the regulator, in the order the clocks start.
 * The yearly self-assessment, which is not a report of an incident, is with the governance duties in governance.ts. For all others, this is the only place where they are written: pages, templates and downloads read them from here.
 * The build compares them with the clocks in duties.ts. Facts from docs/RESEARCH.md.
 */
export interface Deadline {
  recipient: Text;
  report: Text;
  limit: Text;
  /** When the clock starts. */
  from: Text;
  /** Set when the limit is counted in minutes from the start; must equal a report in duties.ts. */
  minutes: number | null;
  /** The entry in duties.ts, if there is one. */
  duty: string | null;
  sources: string[];
  toConfirm: Text | null;
}

const bank = t('Banco de Moçambique', 'Banco de Moçambique');
const csirts = t('CSIRT sectorial e CSIRT Nacional', 'Sector CSIRT and National CSIRT');
const start = t('Início da indisponibilidade', 'Start of the outage');
const byAuthority = t(
  'O prazo é determinado pela Autoridade Nacional de Segurança Cibernética. Não foi encontrado nenhum prazo publicado.',
  'The deadline is set by the Autoridade Nacional de Segurança Cibernética (National Cybersecurity Authority). No published deadline was found.',
);

export const deadlines = {
  'outage-preliminary': {
    recipient: bank, report: t('Pagamentos indisponíveis por mais de 10 minutos: relatório preliminar', 'Payments unavailable for more than 10 minutes: preliminary report'),
    limit: t('15 minutos', '15 minutes'), from: start, minutes: 15, duty: 'payment-outage', sources: ['L-05'],
    toConfirm: t('O texto não prevê excepção para uma suspensão deliberada. Assuma que também conta.', 'The text makes no exception for a deliberate suspension. Assume that it counts too.'),
  },
  'outage-interim': {
    recipient: bank, report: t('Pagamentos indisponíveis por mais de 10 minutos: relatório intermédio', 'Payments unavailable for more than 10 minutes: interim report'),
    limit: t('60 minutos', '60 minutes'), from: start, minutes: 60, duty: 'payment-outage', sources: ['L-04', 'L-05'], toConfirm: null,
  },
  'instant-outage': {
    recipient: t('Entidade gestora dos pagamentos instantâneos, e clientes', 'Managing entity of the instant payment system, and clients'),
    report: t('Aviso de indisponibilidade imprevista superior a 30 minutos', 'Notice of an unplanned outage longer than 30 minutes'),
    limit: t('Sem prazo indicado', 'No deadline given'), from: start, minutes: null, duty: 'instant-payments', sources: ['L-06'], toConfirm: null,
  },
  'data-centre-parity': {
    recipient: bank, report: t('Centros de dados primário e secundário deixam de ser equiparados, mesmo temporariamente', 'Primary and secondary data centres no longer match, even temporarily'),
    limit: t('Imediatamente', 'Immediately'), from: t('Ocorrência do facto', 'The moment it happens'), minutes: null, duty: null, sources: ['L-11'], toConfirm: null,
  },
  'payment-company': {
    recipient: t('Banco de Moçambique, e utilizadores cujos interesses financeiros possam ser afectados', 'Banco de Moçambique, and users whose financial interests may be affected'),
    report: t('Só empresas prestadoras de serviços de pagamentos: incidente operacional ou de segurança de carácter severo', 'Payment service companies only: severe operational or security incident'),
    limit: t('Imediatamente', 'Immediately'), from: t('Ocorrência do incidente', 'The occurrence of the incident'), minutes: null, duty: null, sources: ['L-12'],
    toConfirm: t('O aviso não define "severo" nem indica o canal. Falta confirmar como se articula com os relatórios de incidentes.', 'The notice does not define "severe" or name a channel. How it fits with the incident reports is still to be confirmed.'),
  },
  'incident-preliminary': {
    recipient: bank, report: t('Incidente de nível médio, alto ou crítico: relatório preliminar', 'Incident at medium, high or critical level: preliminary report'),
    limit: t('24 horas', '24 hours'), from: t('Ocorrência do incidente, não a detecção', 'The occurrence of the incident, not its detection'),
    minutes: 1440, duty: 'incident-24h', sources: ['L-02', 'L-03'], toConfirm: null,
  },
  'incident-interim': {
    recipient: bank, report: t('Incidente: relatório intermédio', 'Incident: interim report'),
    limit: t('10 dias úteis', '10 working days'), from: t('Envio do relatório preliminar', 'Submission of the preliminary report'),
    minutes: null, duty: null, sources: ['L-02', 'L-03'], toConfirm: null,
  },
  'incident-final': {
    recipient: bank, report: t('Incidente: relatório final', 'Incident: final report'),
    limit: t('30 dias úteis', '30 working days'),
    from: t('Envio do relatório intermédio, segundo o Aviso. Relatório preliminar, segundo o modelo da Circular', 'Submission of the interim report, according to the notice. Preliminary report, according to the form in the circular'),
    minutes: null, duty: null, sources: ['L-02', 'L-03'],
    toConfirm: t('Os dois textos não coincidem. Cumpra a data mais próxima: conte a partir do relatório preliminar.', 'The two texts disagree. Meet the earlier date: count from the preliminary report.'),
  },
  'incident-short': {
    recipient: bank, report: t('Incidente resolvido em menos de 24 horas: relatórios intermédio e final', 'Incident resolved in under 24 hours: interim and final reports'),
    limit: t('5 dias', '5 days'), from: t('O aviso não indica', 'Not stated in the notice'), minutes: null, duty: null, sources: ['L-02'],
    toConfirm: t('O texto não indica se são dias úteis nem desde quando contam. Conte dias de calendário a partir do relatório preliminar.', 'The text does not state whether these are working days, or when the count starts. Count calendar days from the preliminary report.'),
  },
  'csirt-notice': {
    recipient: csirts, report: t('Incidente cibernético com impacto significativo', 'Cyber incident with a significant impact'),
    limit: t('[A CONFIRMAR]', '[TO CONFIRM]'), from: t('[A CONFIRMAR]', '[TO CONFIRM]'), minutes: null, duty: 'national-csirt', sources: ['L-07'], toConfirm: byAuthority,
  },
  'csirt-monthly': {
    recipient: csirts, report: t('Operadores de serviços essenciais (como instituições de crédito), de infra-estruturas críticas e provedores de serviços digitais: relatório da resposta e resolução do incidente', 'Essential service operators (such as credit institutions), critical infrastructure operators and digital service providers: report on the response to and resolution of the incident'),
    limit: t('Mensal', 'Monthly'), from: t('A lei não indica', 'Not stated in the law'), minutes: null, duty: null, sources: ['L-07'], toConfirm: null,
  },
  'quarterly': {
    recipient: bank, report: t('Relação agregada dos incidentes do trimestre', 'Aggregate list of the incidents in the quarter'),
    limit: t('Até ao dia 15 do mês seguinte', 'By the 15th of the following month'), from: t('Fim do trimestre', 'End of the quarter'),
    minutes: null, duty: null, sources: ['L-02', 'L-03'], toConfirm: null,
  },
} as const satisfies Record<string, Deadline>;
export type DeadlineId = keyof typeof deadlines;
