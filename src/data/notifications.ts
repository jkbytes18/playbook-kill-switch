import type { ChannelId } from './channels.ts';
import type { DeadlineId } from './deadlines.ts';
import type { PageId } from './routes.ts';
import { roles } from './roles.ts';
import { signoff } from './signoff.ts';
import type { TemplateId } from './templates/index.ts';
import { t, type Text } from './types.ts';

/** Who to tell, when and how (PB-5). Legal duties take their deadlines from deadlines.ts and never write one here. */
export interface Notification {
  id: string;
  recipient: Text;
  trigger: Text;
  /** A legal duty lists its deadlines. Good practice gives a suggested moment instead. */
  timing: { deadlines: DeadlineId[] } | { suggested: Text; from: Text };
  channel: { official: ChannelId } | { suggested: Text };
  content: Text;
  responsible: Text;
  approver: Text;
  /** Legal basis, or why this is good practice. */
  basis: Text;
  sources: string[];
  toConfirm: Text | null;
  templates: TemplateId[];
  link?: PageId;
}

const lead = t('Responsável de turno do CSIRT', 'CSIRT on-duty lead');
const executive = t('Administrador executivo de turno', 'On-duty executive');
const cisoReviewed = signoff.csirts.approves;
const infrastructure = t('Infra-estrutura', 'Infrastructure');
const compliance = t('Conformidade', 'Compliance');
const communications = t('Comunicação', 'Communications');
const payments = t('Responsável pelos pagamentos', 'Head of payments');
const contract = t('O que o contrato indicar. Confirme o prazo antes de um incidente', 'As stated in the contract. Check the deadline before an incident');
const known = t('Contacto acordado previamente, fora dos sistemas afectados', 'Contact agreed beforehand, outside the affected systems');
const practice = t('Boa prática', 'Good practice');

export const legalNotifications: Notification[] = [
  {
    id: 'bdm-pagamentos', recipient: t('Banco de Moçambique: pagamentos parados', 'Banco de Moçambique: payment outage'),
    trigger: t('Qualquer serviço de pagamento electrónico indisponível por mais de 10 minutos, seja qual for a causa', 'Any electronic payment service unavailable for more than 10 minutes, whatever the cause'),
    timing: { deadlines: ['outage-preliminary', 'outage-interim'] }, channel: { official: 'bdm-outage' },
    content: t('Preliminar: sistema afectado, hora de início, descrição breve e impacto. Intermédio: os 14 campos do modelo oficial', 'Preliminary: affected system, start time, short description and impact. Interim: the 14 fields of the official form'),
    responsible: signoff.outage.prepares, approver: signoff.outage.approves,
    basis: t('Aviso n.º 2/GBM/2026, artigo 6, e Circular de 2 de Novembro de 2026', 'Aviso n.º 2/GBM/2026, article 6, and the circular of 2 November 2026'),
    sources: ['L-04', 'L-05'], toConfirm: null, templates: ['outage-report'],
  },
  {
    id: 'bdm-incidente', recipient: t('Banco de Moçambique: incidente', 'Banco de Moçambique: incident'),
    trigger: t('Incidente tecnológico ou cibernético de nível médio, alto ou crítico. Os de nível baixo não se reportam ao abrigo do Aviso n.º 8/GBM/2025, mas ficam documentados. Se forem cibernéticos, falta confirmar o artigo 6 do Aviso n.º 2/GBM/2024 [A CONFIRMAR]', 'Technology or cyber incident at medium, high or critical level. Low-level incidents are not reported under Aviso n.º 8/GBM/2025, but are documented. For cyber incidents, article 6 of Aviso n.º 2/GBM/2024 is still to be confirmed [TO CONFIRM]'),
    timing: { deadlines: ['incident-preliminary', 'incident-interim', 'incident-final', 'incident-short'] }, channel: { official: 'bdm-incident' },
    content: t('As partes A, B e C do modelo oficial. Actualize o intermédio sempre que houver informação nova relevante', 'Parts A, B and C of the official form. Update the interim report whenever there is relevant new information'),
    responsible: signoff.incident.prepares, approver: signoff.incident.approves,
    basis: t('Aviso n.º 8/GBM/2025, artigos 5 a 7, e Circular n.º 01/EFI/2026', 'Aviso n.º 8/GBM/2025, articles 5 to 7, and Circular n.º 01/EFI/2026'),
    sources: ['L-02', 'L-03'],
    toConfirm: t('O Aviso n.º 2/GBM/2024 também pede reporte em 24 horas e não menciona níveis. Falta confirmar se inclui os incidentes cibernéticos de nível baixo.', 'Aviso n.º 2/GBM/2024 also asks for a report within 24 hours and does not mention levels. Whether it covers low-level cyber incidents is still to be confirmed.'),
    templates: ['incident-preliminary', 'incident-interim', 'incident-final'],
  },
  {
    id: 'empresas-pagamentos', recipient: t('Banco de Moçambique e utilizadores: empresas de pagamentos', 'Banco de Moçambique and users: payment companies'),
    trigger: t('Incidente operacional ou de segurança de carácter severo. Só para empresas prestadoras de serviços de pagamentos', 'Severe operational or security incident. Only for payment service companies'),
    timing: { deadlines: ['payment-company'] },
    channel: { suggested: t('O aviso não indica o canal. Defina-o com o regulador antes de um incidente', 'The notice does not name a channel. Agree it with the regulator before an incident') },
    content: t('Ao regulador: o que aconteceu e o impacto. Aos utilizadores: o incidente e o que podem fazer para reduzir os efeitos', 'To the regulator: what happened and the impact. To users: the incident and what they can do to reduce its effects'),
    responsible: lead, approver: t(`${signoff.preliminary.approves.pt}. A parte para os utilizadores segue as regras das mensagens para clientes`, `${signoff.preliminary.approves.en}. The part for users follows the rules for client messages`),
    basis: t('Aviso n.º 1/GBM/2024, artigo 26', 'Aviso n.º 1/GBM/2024, article 26'),
    sources: ['L-12'], toConfirm: null, templates: ['incident-preliminary', 'client-messages'],
  },
  {
    id: 'pagamentos-instantaneos', recipient: t('Entidade gestora dos pagamentos instantâneos, e clientes', 'Managing entity of the instant payment system, and clients'),
    trigger: t('Indisponibilidade imprevista dos sistemas da Instituição por mais de 30 minutos. Só para participantes no sistema', "Unplanned outage of the Institution's systems for more than 30 minutes. Only for participants in the system"),
    timing: { deadlines: ['instant-outage'] }, channel: { suggested: t('Contacto operacional da entidade gestora. Para os clientes, os canais habituais', "The managing entity's operations contact. For clients, the usual channels") },
    content: t('Serviço parado, hora de início, alternativas e próxima actualização', 'Service down, start time, alternatives and next update'),
    responsible: signoff.instant.prepares, approver: signoff.instant.approves,
    basis: t('Aviso n.º 1/GBM/2026, artigo 16. A manutenção programada comunica-se com 3 dias úteis de antecedência', 'Aviso n.º 1/GBM/2026, article 16. Planned maintenance is announced 3 working days in advance'),
    sources: ['L-06'], toConfirm: null, templates: ['instant-notice', 'client-messages'],
  },
  {
    id: 'csirt-nacional', recipient: t('CSIRT Nacional: nCSIRT.Mz', 'National CSIRT: nCSIRT.Mz'),
    trigger: t('Incidente cibernético com impacto significativo, por exemplo se o serviço essencial ficar parado além do máximo admissível', 'Cyber incident with a significant impact, for example if the essential service stays down beyond the allowed maximum'),
    timing: { deadlines: ['csirt-notice', 'csirt-monthly'] }, channel: { official: 'national' },
    content: t('Utilizadores afectados, duração, zona geográfica, gravidade e impacto. Junte os IOCs e o TLP', 'Users affected, duration, geographic area, severity and impact. Add the IOCs and the TLP'),
    responsible: signoff.csirts.prepares, approver: signoff.csirts.approves,
    basis: t('Lei n.º 13/2026, artigos 57 a 60. Notificar não aumenta a responsabilidade de quem notifica', 'Lei n.º 13/2026, articles 57 to 60. Notifying does not increase the liability of the notifying party'),
    sources: ['L-07', 'L-08'], toConfirm: t('Até haver um prazo publicado, notifique imediatamente depois do relatório preliminar ao Banco de Moçambique. É uma recomendação.', 'Until a deadline is published, notify right after the preliminary report to Banco de Moçambique. This is a recommendation.'),
    templates: ['csirt-notification'],
  },
  {
    id: 'csirt-sectorial', recipient: t('CSIRT do sector financeiro', 'Financial-sector CSIRT'),
    trigger: t('O mesmo incidente que se notifica ao CSIRT Nacional', 'The same incident that is notified to the National CSIRT'),
    timing: { deadlines: ['csirt-notice', 'csirt-monthly'] }, channel: { official: 'sector' },
    content: t('A mesma notificação', 'The same notification'), responsible: signoff.csirts.prepares, approver: signoff.csirts.approves,
    basis: t('Lei n.º 13/2026, artigos 36 e 58 a 60', 'Lei n.º 13/2026, articles 36 and 58 to 60'), sources: ['L-07', 'L-14'],
    toConfirm: t('Consta como em criação. Se não houver contacto, notifique o CSIRT Nacional e registe a tentativa.', 'It is listed as being created. If there is no contact, notify the National CSIRT and record the attempt.'),
    templates: ['csirt-notification'],
  },
  {
    id: 'bdm-centros-dados', recipient: t('Banco de Moçambique: centros de dados', 'Banco de Moçambique: data centres'),
    trigger: t('O isolamento ou o incidente faz com que o centro de dados secundário deixe de equivaler ao primário', 'The isolation or the incident means that the secondary data centre no longer matches the primary'),
    timing: { deadlines: ['data-centre-parity'] }, channel: { suggested: t('O aviso não indica um canal. Defina-o previamente com o Banco de Moçambique', 'The notice names no channel. Agree it with Banco de Moçambique beforehand') },
    content: t('O que deixou de estar equiparado, desde quando, riscos e medidas', 'What no longer matches, since when, risks and measures'),
    responsible: infrastructure, approver: t('CIO, depois da revisão da Conformidade', 'CIO, after review by compliance'),
    basis: t('Aviso n.º 6/GBM/2026, artigo 6', 'Aviso n.º 6/GBM/2026, article 6'), sources: ['L-11'], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'bdm-trimestral', recipient: t('Banco de Moçambique: relação trimestral', 'Banco de Moçambique: quarterly list'),
    trigger: t('Fim de cada trimestre', 'End of each quarter'),
    timing: { deadlines: ['quarterly'] }, channel: { official: 'bdm-incident' },
    content: t('O Anexo II do modelo oficial e uma carta assinada por um membro do Conselho de Administração e pelo executivo sénior responsável', 'Annex II of the official form and a letter signed by a board member and the senior executive responsible'),
    responsible: compliance, approver: t('Assinam os dois: um membro do Conselho de Administração e o executivo sénior responsável', 'Both sign: a board member and the senior executive responsible'),
    basis: t('Aviso n.º 8/GBM/2025, artigo 8', 'Aviso n.º 8/GBM/2025, article 8'), sources: ['L-02', 'L-03'], toConfirm: null, templates: [],
  },
];

export const practiceNotifications: Notification[] = [
  {
    id: 'administracao', recipient: t('Comissão Executiva e Conselho de Administração', 'Executive committee and board'),
    trigger: t('Qualquer isolamento de nível N3 ou superior, qualquer dos isolamentos mais sensíveis, ou um incidente de nível alto ou crítico', 'Any isolation at N3 or above, any of the most sensitive isolations, or an incident at high or critical level'),
    timing: { suggested: t('Imediatamente para o administrador executivo de turno, o CIO e o CISO. O Conselho, na primeira hora, em N4, N5, nos isolamentos mais sensíveis ou num incidente crítico', 'Immediately for the on-duty executive, the CIO and the CISO. The board, within the first hour, for N4, N5, the most sensitive isolations or a critical incident'), from: t('Decisão de isolar', 'Decision to isolate') },
    channel: { suggested: known }, content: t('O que parou, impacto, decisões pedidas e prazos legais em curso', 'What stopped, impact, decisions needed and legal deadlines running'),
    responsible: t('O responsável de turno do CSIRT avisa os executivos. O administrador executivo de turno avisa o Conselho', 'The CSIRT on-duty lead informs the executives. The on-duty executive informs the board'), approver: t('Não precisa de aprovação', 'No approval needed'), basis: practice, sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'colaboradores', recipient: t('Colaboradores', 'Staff'),
    trigger: t('O isolamento altera a forma de trabalhar, ou os colaboradores podem ser alvo', 'The isolation changes how people work, or staff may be targets'),
    timing: { suggested: t('Até 30 minutos. Balcões e centro de contacto antes dos clientes', 'Within 30 minutes. Branches and contact centre before clients'), from: t('Isolamento confirmado', 'Isolation confirmed') },
    channel: { suggested: t('Canal alternativo, se o correio puder estar comprometido', 'Alternative channel, if email may be compromised') },
    content: t('O que não funciona, o que fazer, o que não fazer e a quem ligar', 'What does not work, what to do, what not to do and who to call'),
    responsible: signoff.staff.prepares, approver: signoff.staff.approves, basis: practice, sources: [], toConfirm: null, templates: ['staff-alert', 'staff-guidance', 'staff-closing'],
  },
  {
    id: 'clientes', recipient: t('Clientes', 'Clients'),
    trigger: t('Um serviço que usam parou, ou os seus dados ou dinheiro foram afectados', 'A service they use has stopped, or their data or money was affected'),
    timing: { suggested: t('Até 30 minutos. Depois, sempre à hora prometida', 'Within 30 minutes. After that, always at the promised time'), from: t('Isolamento confirmado', 'Isolation confirmed') },
    channel: { suggested: t('SMS, aplicação, sítio, redes sociais, balcões e centro de contacto', 'SMS, app, website, social media, branches and contact centre') },
    content: t('Que serviço parou, o que funciona, o que fazer e quando há mais informação', 'Which service stopped, what works, what to do and when there is more information'),
    responsible: signoff.clients.prepares, approver: signoff.clients.approves,
    basis: t('Ter uma estratégia de comunicação com clientes é um dever: Aviso n.º 2/GBM/2024, artigo 38. O prazo e a forma são recomendação', 'Having a strategy for communicating with clients is a duty: Aviso n.º 2/GBM/2024, article 38. The timing and form are a recommendation'),
    sources: ['L-01'], toConfirm: t('A lei de protecção de dados pessoais ainda não está em vigor. Pode criar um dever de avisar os clientes.', 'The personal data protection law is not in force yet. It may create a duty to notify clients.'),
    templates: ['client-messages'], link: 'clientCommunication',
  },
  {
    id: 'policia', recipient: t('Autoridades policiais e judiciais', 'Police and judicial authorities'),
    trigger: t('Indícios de crime, como acesso ilegítimo, fraude ou extorsão', 'Signs of a crime, such as unlawful access, fraud or extortion'),
    timing: { suggested: t('Logo que o Jurídico confirme, sem atrasar o isolamento', 'As soon as legal confirms, without delaying the isolation'), from: t('Indícios de crime', 'Signs of a crime') },
    channel: { suggested: t('Participação formal, através do Jurídico', 'Formal report, through legal') },
    content: t('Factos, horas, prejuízo e lista das provas guardadas', 'Facts, times, loss and a list of the evidence kept'),
    responsible: t('Jurídico', 'Legal'), approver: executive,
    basis: t('Boa prática. O nCSIRT.Mz avisa que notificá-lo não substitui a participação às autoridades', 'Good practice. nCSIRT.Mz warns that notifying it does not replace a report to the authorities'),
    sources: ['L-08'], toConfirm: t('Não foi encontrado um dever geral de participar o crime. Confirme com o Jurídico.', 'No general duty to report the crime was found. Check with legal.'), templates: ['situation-report'],
  },
  {
    id: 'operadores-pagamentos', recipient: t('Operadores de pagamentos', 'Payment operators'),
    trigger: t('O isolamento afecta uma ligação destes operadores, ou o ataque pode passar por ela', 'The isolation affects one of their connections, or the attack may travel through it'),
    timing: { suggested: t('Antes de isolar, se não causar atraso. Se causar, imediatamente a seguir', 'Before isolating, if it causes no delay. If it does, right after'), from: t('Decisão de isolar', 'Decision to isolate') },
    channel: { suggested: known }, content: t('Ligação interrompida, hora, operações pendentes e contacto', 'Connection interrupted, time, pending operations and contact'),
    responsible: payments, approver: lead, basis: practice, sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'marcas-cartoes', recipient: t('Marcas de cartões', 'Card schemes'),
    trigger: t('Dados de cartões expostos, fraude com cartões ou emissão parada', 'Card data exposed, card fraud or issuing stopped'),
    timing: { suggested: contract, from: t('A regra da marca', "The scheme's rule") }, channel: { suggested: t('Contacto indicado no contrato', 'Contact named in the contract') },
    content: t('Cartões ou intervalos afectados, período e medidas. Nunca números completos por correio', 'Cards or ranges affected, period and measures. Never full numbers by email'),
    responsible: payments, approver: cisoReviewed, basis: t('Contrato', 'Contract'), sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'telecomunicacoes', recipient: t('Operadores de telecomunicações', 'Telecom operators'),
    trigger: t('USSD, SMS ou ligações de dados interrompidos ou usados de forma abusiva; troca fraudulenta de cartões SIM', 'USSD, SMS or data links interrupted or abused; SIM swap fraud'),
    timing: { suggested: t('Imediatamente, se forem necessários para o isolamento', 'Immediately, if they are needed for the isolation'), from: t('Decisão de isolar', 'Decision to isolate') },
    channel: { suggested: known }, content: t('O que suspender ou filtrar, desde quando e quem confirma', 'What to suspend or filter, since when and who confirms'),
    responsible: infrastructure, approver: lead, basis: practice, sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'fornecedores', recipient: t('Fornecedores', 'Vendors'),
    trigger: t('O sistema afectado pertence-lhes, têm acesso remoto ou têm de executar o isolamento', 'The affected system is theirs, they have remote access or they must carry out the isolation'),
    timing: { suggested: t('Imediatamente, se tiverem de agir', 'Immediately, if they must act'), from: t('Decisão de isolar', 'Decision to isolate') },
    channel: { suggested: t('Linha de suporte 24/7 do contrato. Confirme a identidade com chamada de volta', '24/7 support line in the contract. Confirm identity by calling back') },
    content: t('Só o necessário para agirem', 'Only what they need in order to act'), responsible: infrastructure, approver: lead, basis: t('Contrato e boa prática', 'Contract and good practice'), sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'seguradora', recipient: t('Seguradora', 'Insurer'),
    trigger: t('A apólice cobre incidentes cibernéticos, fraude ou interrupção do negócio', 'The policy covers cyber incidents, fraud or business interruption'),
    timing: { suggested: contract, from: t('O que a apólice indicar', 'As stated in the policy') }, channel: { suggested: t('Contacto de sinistros da apólice', 'Claims contact in the policy') },
    content: t('Hora, serviços afectados e custos previstos. Pergunte antes de contratar peritos', 'Time, services affected and expected costs. Ask before hiring experts'),
    responsible: roles.risk.name, approver: t('Jurídico', 'Legal'), basis: t('Contrato', 'Contract'), sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'grupo', recipient: t('Grupo, se aplicável', 'Group, if applicable'),
    trigger: t('A Instituição pertence a um grupo e partilha sistemas, redes ou marca', 'The Institution belongs to a group and shares systems, networks or a brand'),
    timing: { suggested: t('Na primeira hora. Antes, se a rede partilhada estiver em risco', 'Within the first hour. Sooner, if the shared network is at risk'), from: t('Decisão de isolar', 'Decision to isolate') },
    channel: { suggested: known }, content: t('Relatório de situação e ligações partilhadas que foram interrompidas', 'Situation report and shared connections that were interrupted'),
    responsible: lead, approver: executive, basis: practice, sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'risco-conformidade', recipient: t('Parceiros de risco e conformidade', 'Risk and compliance partners'),
    trigger: t('Qualquer incidente que possa ter reporte obrigatório, ou que afecte auditores ou parceiros com dever de controlo', 'Any incident that may need a mandatory report, or that affects auditors or partners with a control duty'),
    timing: { suggested: t('Na primeira hora', 'Within the first hour'), from: t('Detecção', 'Detection') },
    channel: { suggested: known }, content: t('Relatório de situação, prazos legais e decisões tomadas', 'Situation report, legal deadlines and decisions taken'),
    responsible: lead, approver: t('Não precisa de aprovação dentro da Instituição', 'No approval needed inside the Institution'), basis: practice, sources: [], toConfirm: null, templates: ['situation-report'],
  },
  {
    id: 'outros-csirts', recipient: t('Outros CSIRTs', 'Other CSIRTs'),
    trigger: t('O mesmo ataque pode atingir outras instituições', 'The same attack may hit other institutions'),
    timing: { suggested: t('Logo que haja IOCs verificados', 'As soon as there are verified IOCs'), from: t('IOCs verificados', 'IOCs verified') },
    channel: { suggested: t('Grupo de CSIRTs, com a ferramenta de alerta deste sítio', 'CSIRT group, with the alert tool on this site') },
    content: t('Tipo de ataque, IOCs e o que fazer de imediato, com o TLP adequado. Respeite o segredo bancário', 'Type of attack, IOCs and what to do now, with the right TLP. Respect bank secrecy'),
    responsible: lead, approver: t('Segundo responsável de turno do CSIRT, dentro do TLP', 'Second CSIRT on-duty lead, within the TLP'),
    basis: t('Boa prática. O segredo bancário continua a aplicar-se: Aviso n.º 8/GBM/2025, artigo 9', 'Good practice. Bank secrecy still applies: Aviso n.º 8/GBM/2025, article 9'), sources: ['L-02', 'F-08'], toConfirm: null, templates: [], link: 'shareAlert',
  },
  {
    id: 'comunicacao-social', recipient: t('Comunicação social', 'Media'),
    trigger: t('Há perguntas de jornalistas, ou o serviço parado é visível para o público', 'Journalists are asking, or the outage is visible to the public'),
    timing: { suggested: t('Nunca antes dos clientes, dos colaboradores e do regulador', 'Never before clients, staff and the regulator'), from: t('Primeira mensagem aos clientes', 'First message to clients') },
    channel: { suggested: t('Um só porta-voz', 'A single spokesperson') },
    content: t('O mesmo texto dos clientes. Sem causas, números nem suspeitos', 'The same text as for clients. No causes, numbers or suspects'),
    responsible: communications, approver: executive, basis: practice, sources: [], toConfirm: null, templates: ['client-messages'], link: 'clientCommunication',
  },
];
export const notifications = [...legalNotifications, ...practiceNotifications];
