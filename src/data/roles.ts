import { t, type Text } from './types.ts';

/** Where each role sits (GOV-2). The regulator asks for "linhas de defesa" but does not say how many: three is our proposal, from source F-18. */
export const lineIds = ['governance', 'management', 'first', 'second', 'third', 'support', 'external'] as const;
export type LineId = (typeof lineIds)[number];

/**
 * Generic roles (PB-4, GOV-4). A proposal to adapt.
 * `answersFor` is executive accountability. It is null when the role only has operational responsibility.
 * `deputy` is null when the role is not critical in the first hours.
 */
export interface Role {
  name: Text;
  line: LineId;
  answersFor: Text | null;
  does: Text;
  deputy: Text | null;
}

export const roles = {
  board: {
    name: t('Conselho de Administração', 'Board of directors'), line: 'governance',
    answersFor: t('Em última instância, pela gestão do risco cibernético da Instituição', "Ultimately, for the Institution's cyber risk management"),
    does: t('Aprova a estratégia, o apetite ao risco e o quadro de delegações. Fiscaliza, directamente ou por um comité. Não opera nem autoriza isolamentos', 'Approves the strategy, the risk appetite and the delegation framework. Oversees, directly or through a committee. Does not operate or authorise isolations'),
    deputy: t('Presidente do comité que acompanha o risco', 'Chair of the committee that monitors risk'),
  },
  executives: {
    name: t('Comissão Executiva', 'Executive committee'), line: 'management',
    answersFor: t('N5 e isolamentos mais sensíveis, reposição depois destes e de N4, meios e relatório anual ao Conselho', 'N5 and the most sensitive isolations, restoration after these and after N4, resources and the annual report to the board'),
    does: t('Mantém um administrador executivo de turno. Aprova os níveis e as fichas, dentro do quadro de delegações', 'Keeps an on-duty executive available. Approves levels and cards, within the delegation framework'),
    deputy: t('Segundo administrador executivo de turno', 'Second on-duty executive'),
  },
  cio: {
    name: t('Director de Sistemas de Informação (CIO)', 'Chief information officer (CIO)'), line: 'first',
    answersFor: t('Operação da tecnologia, isolamentos N1 a N4, salvo os mais sensíveis, e reposição técnica', 'Technology operations, N1 to N4 isolations except the most sensitive, and technical restoration'),
    does: t('Mobiliza as equipas técnicas e os fornecedores, e assegura a continuidade', 'Mobilises technical teams and vendors, and ensures continuity'),
    deputy: t('Director adjunto de Sistemas, que não executa o isolamento', 'Deputy CIO, who does not carry out the isolation'),
  },
  owner: {
    name: t('Responsável de negócio da interface', 'Business owner of the endpoint'), line: 'first',
    answersFor: t('Risco do serviço, dentro dos limites aprovados, e decisão de o repor até N3', 'The risk of the service, within approved limits, and the decision to restore it up to N3'),
    does: t('É o responsável pelo risco. Conhece o impacto, aceita ou recusa o risco residual e não executa o isolamento', 'Is the risk owner. Knows the impact, accepts or refuses the residual risk, and does not carry out the isolation'),
    deputy: t('Substituto indicado no registo da interface', 'Deputy named in the endpoint register'),
  },
  commander: {
    name: t('Comandante do incidente', 'Incident commander'), line: 'first', answersFor: null,
    does: t('Dirige a resposta e mantém uma só versão dos factos. É o responsável de turno do CSIRT, até a Comissão Executiva nomear outro', 'Runs the response and keeps a single version of the facts. This is the CSIRT on-duty lead, until the executive committee names someone else'),
    deputy: t('Segundo responsável de turno do CSIRT', 'Second CSIRT on-duty lead'),
  },
  csirt: {
    name: t('CSIRT (inclui o SOC)', 'CSIRT (including the SOC)'), line: 'first', answersFor: null,
    does: t('Detectam, avaliam, isolam e guardam as provas. Reportam ao CISO, no plano hierárquico e no plano funcional', 'Detect, triage, isolate and keep the evidence. They report to the CISO, both hierarchically and functionally'),
    deputy: t('Analista de reserva', 'Reserve analyst'),
  },
  infrastructure: {
    name: t('Infra-estrutura', 'Infrastructure'), line: 'first', answersFor: null,
    does: t('Isola e repõe redes, servidores, identidades e cópias. O responsável de turno co-autoriza o N4 e tem um substituto nomeado. Quem autoriza não é quem executa', 'Isolates and restores networks, servers, identities and backups. The on-duty lead co-authorises N4 and has a named deputy. The person who authorises is not the person who carries it out'),
    deputy: t('Segundo administrador de sistemas de turno', 'Second on-duty system administrator'),
  },
  applications: {
    name: t('Aplicações', 'Applications'), line: 'first', answersFor: null,
    does: t('Isola e repõe aplicações e APIs, e corrige falhas', 'Isolates and restores applications and APIs, and fixes flaws'),
    deputy: t('Segundo técnico de aplicações', 'Second application engineer'),
  },
  digital: {
    name: t('Canais digitais', 'Digital channels'), line: 'first', answersFor: null,
    does: t('Mede o impacto nos canais e prepara a decisão do responsável de negócio', "Measures the impact on channels and prepares the business owner's decision"),
    deputy: t('Gestor de canal de turno', 'On-duty channel manager'),
  },
  payments: {
    name: t('Pagamentos', 'Payments'), line: 'first', answersFor: null,
    does: t('Trata transacções em curso, reconcilia e prepara o reporte de indisponibilidade', 'Handles transactions in flight, reconciles and prepares the outage report'),
    deputy: t('Segundo responsável pelos pagamentos', 'Second head of payments'),
  },
  fraud: {
    name: t('Fraude', 'Fraud'), line: 'first', answersFor: null,
    does: t('Retém transacções suspeitas e protege contas de clientes', 'Holds suspicious transactions and protects client accounts'),
    deputy: t('Analista de fraude de turno', 'On-duty fraud analyst'),
  },
  ciso: {
    name: t('Director de Segurança da Informação (CISO)', 'Chief information security officer (CISO)'), line: 'second',
    answersFor: t('Implementação da estratégia e do quadro de gestão do risco cibernético, supervisão independente, direcção do CSIRT, que inclui o SOC, regras de segurança e relatórios de incidente ao regulador', 'Implementation of the cyber risk strategy and framework, independent oversight, leadership of the CSIRT, which includes the SOC, security rules and incident reports to the regulator'),
    does: t('Propõe a estratégia e as políticas, dá parecer e questiona. Dirige o CSIRT, que inclui o SOC. Não comanda o incidente nem opera os sistemas de tecnologia', 'Proposes the strategy and policies, gives opinions and challenges. Heads the CSIRT, which includes the SOC. Does not command the incident or run the technology systems'),
    deputy: t('CISO adjunto, que não está na escala do CSIRT', 'Deputy CISO, who is not on the CSIRT rota'),
  },
  risk: {
    name: t('Gestão de Risco', 'Risk management'), line: 'second',
    answersFor: t('Quadro de gestão do risco empresarial (ERMF) e registo de riscos', 'Enterprise risk management framework (ERMF) and risk register'),
    does: t('Mede a exposição face ao apetite, questiona as decisões de risco e apoia a classificação da gravidade', 'Measures exposure against appetite, challenges risk decisions and supports the severity classification'),
    deputy: t('Segundo elemento da Gestão de Risco', 'Second risk officer'),
  },
  compliance: {
    name: t('Conformidade', 'Compliance'), line: 'second',
    answersFor: t('Controlo dos prazos e revisão dos relatórios de incidente antes do envio', 'Tracking deadlines and reviewing reports before they are sent'),
    does: t('Interpreta os deveres de reporte, revê os relatórios e guarda a prova do envio', 'Interprets reporting duties, reviews reports and keeps proof of submission'),
    deputy: t('Segundo elemento da Conformidade', 'Second compliance officer'),
  },
  dpo: {
    name: t('Responsável pela protecção de dados', 'Data protection owner'), line: 'second', answersFor: null,
    does: t('Avalia o impacto nos dados pessoais e aconselha. É uma função recomendada: a lei de protecção de dados ainda não está em vigor', 'Assesses the impact on personal data and advises. This is a recommended role: the data protection law is not in force yet'),
    deputy: null,
  },
  audit: {
    name: t('Auditoria Interna', 'Internal audit'), line: 'third',
    answersFor: t('Avaliação independente de delegações, isolamentos, testes e correcções', 'Independent assessment of delegations, isolations, tests and fixes'),
    does: t('Reporta ao Conselho de Administração ou ao seu comité. Inclui o auditor interno da segurança cibernética. Não aprova nem executa', 'Reports to the board or its committee. Includes the internal auditor for cyber security. Does not approve or carry out'),
    deputy: null,
  },
  legal: {
    name: t('Jurídico', 'Legal'), line: 'support', answersFor: null,
    does: t('Aconselha sobre deveres, contratos, provas e participações às autoridades', 'Advises on duties, contracts, evidence and reports to the authorities'),
    deputy: t('Advogado de reserva', 'Reserve lawyer'),
  },
  communications: {
    name: t('Comunicação', 'Communications'), line: 'support',
    answersFor: t('Uma só mensagem, aprovada e verdadeira, para clientes, colaboradores e imprensa', 'One message, approved and true, for clients, staff and the media'),
    does: t('Prepara as mensagens e indica o porta-voz', 'Prepares the messages and names the spokesperson'),
    deputy: t('Segundo elemento da Comunicação', 'Second communications officer'),
  },
  service: {
    name: t('Atendimento a clientes', 'Customer service'), line: 'support', answersFor: null,
    does: t('Responde a clientes com o guião aprovado e transmite o que ouve', 'Answers clients with the approved script and passes on what it hears'),
    deputy: t('Supervisor de turno', 'On-duty supervisor'),
  },
  hr: {
    name: t('Recursos Humanos', 'Human resources'), line: 'support', answersFor: null,
    does: t('Informa os colaboradores e trata casos internos com sigilo', 'Informs staff and handles internal cases in confidence'),
    deputy: t('Segundo elemento dos Recursos Humanos', 'Second human resources officer'),
  },
  group: {
    name: t('Grupo, se existir', 'Group, if there is one'), line: 'external', answersFor: null,
    does: t('Avalia o risco para outras entidades e interrompe as próprias ligações', 'Assesses the risk to other entities and disconnects its own links'),
    deputy: null,
  },
  vendors: {
    name: t('Fornecedores e SOC contratado', 'Vendors and contracted SOC'), line: 'external', answersFor: null,
    does: t('Isolam e repõem o que gerem, no prazo do contrato. Têm sempre um responsável interno: a responsabilização não se transfere para o fornecedor', 'Isolate and restore what they manage, within the time set in the contract. They always have an internal owner: accountability cannot be outsourced'),
    deputy: t('Linha de urgência 24 horas', '24-hour emergency line'),
  },
} as const satisfies Record<string, Role>;
export type RoleId = keyof typeof roles;

/**
 * Who does what (RACI, GOV-5). One accountable role per activity, and always one that answers for a result (`answersFor`).
 * `own` marks the few activities that the accountable role carries out itself.
 * Agrees with the levels, the notification table, the templates and the restoration page.
 */
export interface Activity {
  activity: Text;
  a: RoleId;
  r: RoleId[];
  own?: true;
  c: RoleId[];
  i: RoleId[];
}
export const raci: Activity[] = [
  { activity: t('Aprovar a estratégia, o apetite ao risco e o quadro de delegações', 'Approve the strategy, the risk appetite and the delegation framework'), a: 'board', r: ['executives', 'ciso'], c: ['risk', 'cio', 'legal', 'compliance'], i: ['audit', 'csirt'] },
  { activity: t('Implementar a estratégia e o quadro de gestão do risco cibernético', 'Implement the cyber risk strategy and framework'), a: 'ciso', r: ['cio', 'infrastructure', 'applications', 'csirt'], c: ['risk', 'compliance', 'owner'], i: ['executives', 'board', 'audit'] },
  { activity: t('Definir e rever todos os anos a tolerância ao risco de cada serviço', 'Set and review the risk tolerance of each service every year'), a: 'executives', r: ['risk', 'owner'], c: ['ciso', 'cio', 'compliance'], i: ['board', 'audit'] },
  { activity: t('Aprovar os níveis e as fichas de isolamento', 'Approve the levels and the isolation cards'), a: 'executives', r: ['ciso', 'cio'], c: ['owner', 'risk', 'legal', 'compliance', 'payments'], i: ['csirt', 'group', 'vendors', 'audit'] },
  { activity: t('Aprovar regras de isolamento automático', 'Approve automatic isolation rules'), a: 'ciso', r: ['csirt'], c: ['cio', 'applications', 'owner'], i: ['commander', 'audit'] },
  { activity: t('Supervisionar fornecedores', 'Oversee vendors'), a: 'cio', r: ['infrastructure', 'csirt'], c: ['ciso', 'legal', 'compliance', 'risk'], i: ['vendors', 'owner', 'audit'] },
  { activity: t('Supervisionar o SOC contratado', 'Oversee the contracted SOC'), a: 'ciso', r: ['csirt'], c: ['cio', 'legal', 'compliance', 'risk'], i: ['vendors', 'owner', 'audit'] },
  { activity: t('Detectar e avaliar', 'Detect and triage'), a: 'ciso', r: ['commander', 'csirt', 'fraud'], c: ['infrastructure', 'applications'], i: ['cio'] },
  { activity: t('Classificar a gravidade', 'Classify the severity'), a: 'ciso', r: ['commander'], c: ['risk', 'compliance', 'owner'], i: ['cio', 'executives'] },
  { activity: t('Escalar no momento certo', 'Escalate at the right time'), a: 'ciso', r: ['commander', 'csirt', 'vendors'], c: ['compliance'], i: ['cio', 'executives', 'owner'] },
  { activity: t('Decidir e executar um isolamento N1 ou N2', 'Decide and carry out an N1 or N2 isolation'), a: 'cio', r: ['csirt', 'infrastructure', 'applications', 'vendors'], c: ['digital', 'payments'], i: ['commander', 'owner', 'ciso', 'service'] },
  { activity: t('Decidir e executar um isolamento N3', 'Decide and carry out an N3 isolation'), a: 'cio', r: ['commander', 'csirt', 'infrastructure', 'applications', 'vendors'], c: ['owner', 'digital', 'payments'], i: ['ciso', 'executives', 'service', 'communications'] },
  { activity: t('Decidir e executar um isolamento N4', 'Decide and carry out an N4 isolation'), a: 'cio', r: ['commander', 'infrastructure', 'csirt', 'vendors'], c: ['ciso', 'payments', 'owner'], i: ['executives', 'board', 'risk', 'compliance', 'service', 'communications', 'group'] },
  { activity: t('Decidir e executar um isolamento N5 ou dos mais sensíveis', 'Decide and carry out an N5 or most sensitive isolation'), a: 'executives', r: ['commander', 'infrastructure', 'applications', 'csirt', 'vendors'], c: ['cio', 'ciso', 'payments', 'owner'], i: ['board', 'risk', 'compliance', 'service', 'communications', 'group'] },
  { activity: t('Reportar pagamentos parados', 'Report a payment outage'), a: 'cio', r: ['payments', 'commander'], c: ['compliance'], i: ['ciso', 'executives', 'owner', 'legal'] },
  { activity: t('Reportar o incidente ao regulador e aos CSIRTs Nacional e sectorial', 'Report the incident to the regulator and to the National and sector CSIRTs'), a: 'ciso', r: ['commander', 'csirt'], c: ['compliance', 'legal', 'risk', 'dpo'], i: ['executives', 'board', 'cio', 'group'] },
  { activity: t('Assegurar a auto-avaliação anual e o Plano de Remediação', 'Ensure the yearly self-assessment and the remediation plan'), a: 'board', r: ['ciso', 'risk', 'compliance'], c: ['cio', 'executives', 'legal'], i: ['audit'] },
  { activity: t('Entregar a relação trimestral, assinada também por um membro do Conselho', 'Submit the quarterly list, also signed by a board member'), a: 'ciso', r: ['compliance', 'board'], c: ['commander', 'cio', 'legal'], i: ['executives', 'audit'] },
  { activity: t('Apresentar ao Conselho o relatório escrito anual', 'Present the annual written report to the board'), a: 'executives', r: ['ciso'], c: ['cio', 'risk', 'compliance'], i: ['board', 'audit'] },
  { activity: t('Informar os clientes', 'Inform clients'), a: 'communications', r: ['service', 'digital'], c: ['legal', 'compliance', 'commander', 'dpo'], i: ['executives', 'ciso'] },
  { activity: t('Informar os colaboradores', 'Inform staff'), a: 'communications', r: ['hr'], c: ['csirt', 'compliance'], i: ['executives', 'commander', 'service'] },
  { activity: t('Decidir sobre exigências do atacante', "Decide on the attacker's demands"), a: 'executives', r: ['legal'], c: ['compliance', 'ciso', 'risk'], i: ['board', 'commander'] },
  { activity: t('Aceitar o risco residual, dentro dos limites', 'Accept the residual risk, within the limits'), a: 'owner', r: ['digital', 'payments'], c: ['csirt', 'cio'], i: ['risk', 'ciso', 'audit'] },
  { activity: t('Repor um serviço isolado até N3', 'Restore a service isolated at N3 or below'), a: 'owner', r: ['infrastructure', 'applications', 'vendors'], c: ['commander', 'csirt', 'fraud', 'payments'], i: ['ciso', 'cio', 'communications', 'service', 'compliance'] },
  { activity: t('Repor depois de N4, N5 ou de um isolamento dos mais sensíveis', 'Restore after an N4, N5 or most sensitive isolation'), a: 'executives', r: ['cio', 'infrastructure', 'applications', 'vendors'], c: ['ciso', 'commander', 'owner', 'risk', 'payments', 'fraud'], i: ['board', 'communications', 'service', 'compliance', 'group'] },
  { activity: t('Rever o incidente', 'Review the incident'), a: 'ciso', r: ['commander', 'csirt'], c: ['cio', 'owner', 'risk', 'legal', 'compliance', 'vendors', 'hr'], i: ['board', 'executives', 'group', 'audit'] },
  { activity: t('Corrigir o que falhou na tecnologia', 'Fix what failed in technology'), a: 'cio', r: ['infrastructure', 'applications', 'vendors'], c: ['ciso', 'owner', 'risk'], i: ['executives', 'board', 'audit', 'compliance'] },
  { activity: t('Avaliar de forma independente', 'Assess independently'), a: 'audit', r: [], own: true, c: ['ciso', 'cio', 'risk', 'compliance'], i: ['board', 'executives'] },
];
