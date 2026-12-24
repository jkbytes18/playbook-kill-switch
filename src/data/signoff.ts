import { t, type Text } from './types.ts';

/**
 * Who prepares and who approves each document (GOV-5). The only place where this is written:
 * the notification table and the templates both read it, so that they cannot disagree. Proposals.
 */
const lead = t('Responsável de turno do CSIRT', 'CSIRT on-duty lead');
const payments = t('Responsável pelos pagamentos', 'Head of payments');
const hr = t('Recursos Humanos, com o apoio técnico do CSIRT', 'Human resources, with technical support from the CSIRT');
const communications = t('Comunicação', 'Communications');
const cisoReviewed = t('CISO, depois da revisão da Conformidade', 'CISO, after review by compliance');

export const signoff = {
  outage: { prepares: payments, approves: t('Responsável de turno do CSIRT, com autorização prévia do CIO', 'CSIRT on-duty lead, with prior authorisation from the CIO') },
  preliminary: { prepares: lead, approves: t('CISO, depois da revisão da Conformidade. De noite, segue com autorização prévia e é revisto no mesmo dia', 'CISO, after review by compliance. At night, it goes out with prior authorisation and is reviewed the same day') },
  interim: { prepares: lead, approves: cisoReviewed },
  final: { prepares: lead, approves: t('CISO, depois da revisão da Conformidade. A Comissão Executiva toma conhecimento antes do envio', 'CISO, after review by compliance. The executive committee is informed before it is sent') },
  incident: { prepares: lead, approves: t('CISO, depois da revisão da Conformidade. O preliminar pode seguir com autorização prévia. A Comissão Executiva toma conhecimento do final antes do envio', 'CISO, after review by compliance. The preliminary report may go out with prior authorisation. The executive committee is informed of the final report before it is sent') },
  instant: { prepares: payments, approves: t('Responsável de turno do CSIRT. A parte para os clientes segue as regras das mensagens para clientes', 'CSIRT on-duty lead. The part for clients follows the rules for client messages') },
  csirts: { prepares: lead, approves: cisoReviewed },
  clients: { prepares: communications, approves: t('Jurídico e Conformidade, com textos já aprovados', 'Legal and compliance, with texts already approved') },
  staff: { prepares: hr, approves: communications },
  situation: { prepares: lead, approves: t('Não precisa de aprovação dentro da Instituição. Para fora, aprova quem a tabela de notificações indicar', 'No approval needed inside the Institution. Outside it, the approver named in the notification table') },
  activation: { prepares: t('Quem executa o isolamento', 'The person who carries out the isolation'), approves: t('Quem tem autoridade para o nível. Assina depois, se for urgente', 'The person with authority for the level. Signs afterwards, if urgent') },
  restore: { prepares: lead, approves: t('Responsável de negócio da interface. Se dirigir a equipa que isolou, precisa do parecer escrito do CISO. Em N4, N5 e nos isolamentos mais sensíveis, o administrador executivo de turno, também com esse parecer. Acima da tolerância, a Comissão Executiva, com o mesmo parecer. Acima do apetite, o Conselho de Administração', 'Business owner of the endpoint. If they lead the team that isolated it, they need a written opinion from the CISO. At N4, N5 and for the most sensitive isolations, the on-duty executive, also with that opinion. Above tolerance, the executive committee, with the same opinion. Above appetite, the board') },
} as const satisfies Record<string, { prepares: Text; approves: Text }>;

/** Notifications with a template of their own. The build stops if the two name different people. */
export const ownTemplates: [notification: string, template: string][] = [
  ['bdm-pagamentos', 'outage-report'],
  ['pagamentos-instantaneos', 'instant-notice'],
  ['csirt-nacional', 'csirt-notification'],
  ['csirt-sectorial', 'csirt-notification'],
  ['clientes', 'client-messages'],
  ['colaboradores', 'staff-alert'],
  ['colaboradores', 'staff-guidance'],
  ['colaboradores', 'staff-closing'],
];
