import { t, type Text } from './types.ts';

/** Generic roles (PB-4). A proposal to adapt. `deputy` is null when the role is not critical in the first hours. */
export const roles = {
  commander: { name: t('Comandante do incidente', 'Incident commander'), does: t('Dirige a resposta e mantém uma só versão dos factos. É, por norma, o responsável de turno do CSIRT', 'Runs the response and keeps a single version of the facts. Usually the CSIRT on-duty lead'), deputy: t('Segundo responsável de turno', 'Second on-duty lead') },
  csirt: { name: t('SOC e CSIRT', 'SOC and CSIRT'), does: t('Detectam, avaliam, cortam e guardam as provas', 'Detect, triage, cut and keep the evidence'), deputy: t('Analista de reserva', 'Reserve analyst') },
  ciso: { name: t('Responsável pela segurança (CISO)', 'Head of security (CISO)'), does: t('Garante meios, delegações escritas e a ligação à administração', 'Secures resources, written delegations and the link to the board'), deputy: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead') },
  cio: { name: t('Director de sistemas (CIO)', 'Chief information officer (CIO)'), does: t('Mobiliza as equipas técnicas e os fornecedores', 'Mobilises technical teams and vendors'), deputy: t('Responsável de infra-estrutura', 'Head of infrastructure') },
  infrastructure: { name: t('Infra-estrutura', 'Infrastructure'), does: t('Corta e repõe redes, servidores, identidades e cópias', 'Cuts and restores networks, servers, identities and backups'), deputy: t('Segundo administrador de turno', 'Second on-duty administrator') },
  applications: { name: t('Aplicações', 'Applications'), does: t('Corta e repõe aplicações e APIs, e corrige falhas', 'Cuts and restores applications and APIs, and fixes flaws'), deputy: t('Segundo técnico de aplicações', 'Second application engineer') },
  digital: { name: t('Canais digitais', 'Digital channels'), does: t('Conhece o impacto nos canais e decide a sua reposição', 'Knows the impact on channels and decides on restoring them'), deputy: t('Gestor de canal de turno', 'On-duty channel manager') },
  payments: { name: t('Pagamentos', 'Payments'), does: t('Trata transacções em curso, reconcilia e prepara o reporte de indisponibilidade', 'Handles transactions in flight, reconciles and prepares the outage report'), deputy: t('Segundo responsável de pagamentos', 'Second head of payments') },
  fraud: { name: t('Fraude', 'Fraud'), does: t('Retém transacções suspeitas e protege contas de clientes', 'Holds suspicious transactions and protects client accounts'), deputy: t('Analista de fraude de turno', 'On-duty fraud analyst') },
  risk: { name: t('Risco', 'Risk'), does: t('Mede o impacto e a perda, e apoia a classificação', 'Measures impact and loss, and supports classification'), deputy: null },
  compliance: { name: t('Conformidade', 'Compliance'), does: t('Aprova os relatórios de incidente e acompanha os prazos', 'Approves incident reports and tracks deadlines'), deputy: t('Segundo elemento da Conformidade', 'Second compliance officer') },
  legal: { name: t('Jurídico', 'Legal'), does: t('Aconselha sobre deveres, contratos, provas e queixas', 'Advises on duties, contracts, evidence and complaints'), deputy: t('Advogado de reserva', 'Reserve lawyer') },
  communications: { name: t('Comunicação', 'Communications'), does: t('Prepara as mensagens para clientes, colaboradores e imprensa', 'Prepares messages for clients, staff and media'), deputy: t('Segundo elemento da Comunicação', 'Second communications officer') },
  service: { name: t('Atendimento a clientes', 'Customer service'), does: t('Responde a clientes com o guião aprovado e conta o que ouve', 'Answers clients with the approved script and reports what it hears'), deputy: t('Supervisor de turno', 'On-duty supervisor') },
  hr: { name: t('Recursos humanos', 'Human resources'), does: t('Avisa os colaboradores e trata casos internos com sigilo', 'Informs staff and handles internal cases in confidence'), deputy: null },
  executives: { name: t('Comissão executiva', 'Executive committee'), does: t('Tem um administrador de turno para N5 e para os cortes mais sensíveis', 'Has an on-duty executive for N5 and the most sensitive cuts'), deputy: t('Segundo administrador de turno', 'Second on-duty executive') },
  board: { name: t('Conselho de administração', 'Board'), does: t('Aprova as delegações e os meios, e acompanha as lições', 'Approves delegations and resources, and follows up on lessons'), deputy: null },
  group: { name: t('Grupo, se existir', 'Group, if there is one'), does: t('Avalia o risco para outras entidades e corta as suas ligações', 'Assesses the risk to other entities and cuts its own links'), deputy: null },
  vendors: { name: t('Fornecedores', 'Vendors'), does: t('Cortam e repõem o que gerem, no prazo do contrato', 'Cut and restore what they manage, within the contract time'), deputy: t('Linha de urgência 24 horas', '24-hour emergency line') },
} as const satisfies Record<string, { name: Text; does: Text; deputy: Text | null }>;
export type RoleId = keyof typeof roles;

/** Who does what (RACI). One accountable role per activity. Agrees with the levels, the notification table and the restoration page. */
export const raci: { activity: Text; a: RoleId; r: RoleId[]; c: RoleId[]; i: RoleId[] }[] = [
  { activity: t('Aprovar delegações, níveis e fichas de corte', 'Approve delegations, levels and shutdown cards'), a: 'board', r: ['ciso', 'cio'], c: ['risk', 'legal', 'compliance', 'digital', 'payments'], i: ['csirt', 'group', 'vendors'] },
  { activity: t('Detectar e avaliar', 'Detect and triage'), a: 'commander', r: ['csirt', 'fraud'], c: ['infrastructure', 'applications'], i: ['ciso'] },
  { activity: t('Decidir e executar um corte N1 a N3', 'Decide and carry out an N1 to N3 cut'), a: 'commander', r: ['csirt', 'infrastructure', 'applications', 'vendors'], c: ['digital', 'payments'], i: ['ciso', 'cio', 'service'] },
  { activity: t('Decidir e executar um corte N4, N5 ou dos mais sensíveis', 'Decide and carry out an N4, N5 or most sensitive cut'), a: 'commander', r: ['infrastructure', 'executives', 'csirt'], c: ['payments', 'cio', 'ciso'], i: ['board', 'group', 'service', 'communications'] },
  { activity: t('Reportar pagamentos parados', 'Report a payment outage'), a: 'commander', r: ['payments'], c: ['compliance'], i: ['ciso', 'executives', 'legal'] },
  { activity: t('Reportar o incidente ao regulador e aos CSIRTs', 'Report the incident to the regulator and the CSIRTs'), a: 'compliance', r: ['commander'], c: ['legal', 'risk', 'ciso'], i: ['executives', 'board', 'group'] },
  { activity: t('Informar os clientes', 'Inform clients'), a: 'communications', r: ['service', 'digital'], c: ['legal', 'compliance', 'commander'], i: ['executives'] },
  { activity: t('Informar os colaboradores', 'Inform staff'), a: 'commander', r: ['hr', 'communications'], c: ['compliance'], i: ['executives'] },
  { activity: t('Repor um serviço', 'Restore a service'), a: 'digital', r: ['infrastructure', 'applications', 'vendors'], c: ['commander', 'fraud', 'payments'], i: ['communications', 'service', 'compliance'] },
  { activity: t('Rever o incidente e corrigir', 'Review the incident and fix'), a: 'ciso', r: ['csirt', 'cio', 'risk'], c: ['legal', 'compliance', 'vendors', 'hr'], i: ['board', 'executives', 'group'] },
];
