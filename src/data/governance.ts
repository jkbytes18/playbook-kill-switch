import type { LineId, RoleId } from './roles.ts';
import { t, type Text } from './types.ts';

/**
 * Corporate governance model (GOV-1 to GOV-8).
 * `legalDuties` says what the law and the regulator ask, and of whom. Everything else is a proposal to adapt.
 */

export const lines: Record<LineId, { name: Text; does: Text }> = {
  governance: { name: t('Conselho de Administração', 'Board of directors'), does: t('Orienta, aprova e fiscaliza. Responde em última instância', 'Directs, approves and oversees. Ultimately accountable') },
  management: { name: t('Comissão Executiva', 'Executive committee'), does: t('Executa a estratégia, distribui os meios e decide os casos mais graves', 'Carries out the strategy, assigns resources and decides the most serious cases') },
  first: { name: t('Primeira linha: opera e é responsável pelo risco', 'First line: operates and owns the risk'), does: t('Gere os serviços, aplica os controlos, detecta, isola e repõe', 'Runs the services, applies the controls, detects, isolates and restores') },
  second: { name: t('Segunda linha: supervisiona e questiona', 'Second line: oversees and challenges'), does: t('Define políticas, acompanha o risco e dá parecer independente das operações', 'Sets policies, monitors the risk and gives an opinion independent of operations') },
  third: { name: t('Terceira linha: avalia com independência', 'Third line: assesses independently'), does: t('Verifica se as outras duas funcionam e reporta ao Conselho de Administração', 'Checks that the other two work, and reports to the board') },
  support: { name: t('Funções de apoio', 'Support functions'), does: t('Aconselham e comunicam. Não são um controlo de segunda linha', 'Advise and communicate. They are not a second-line control') },
  external: { name: t('Partes externas', 'External parties'), does: t('Executam o que lhes foi confiado. A responsabilização permanece na Instituição', 'Carry out what was entrusted to them. Accountability stays with the Institution') },
};

/** Whom the text names. A duty of "as instituições" is not presented as a duty of the board. */
export const dutyHolders = {
  board: t('Órgão de administração', 'Board ("órgão de administração")'),
  management: t('Gestão de topo', 'Top management ("gestão de topo")'),
  adminHead: t('Responsável pela área administrativa', 'Person in charge of the administrative area'),
  institution: t('Instituição', 'Institution'),
} as const;
export interface LegalDuty {
  holder: keyof typeof dutyHolders;
  article: Text;
  duty: Text;
  /** L-01: Aviso n.º 2/GBM/2024. L-02: Aviso n.º 8/GBM/2025. L-07: Lei n.º 13/2026. */
  source: 'L-01' | 'L-02' | 'L-07';
}
const art = (n: string, pt = '', en = pt) => t(`Artigo ${n}${pt}`, `Article ${n}${en}`);

export const legalDuties: LegalDuty[] = [
  { holder: 'board', source: 'L-01', article: art('13, n.º 1 a)'), duty: t('Responde, em última instância, por assegurar que a instituição cumpre as directrizes.', 'Is ultimately responsible for ensuring that the institution complies with the guidelines.') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 1 b)'), duty: t('Fiscaliza a gestão do risco cibernético. Pode delegar esta função num comité, existente ou criado para o efeito.', 'Oversees cyber risk management. It may delegate this function to a committee, existing or created for the purpose.') },
  { holder: 'board', source: 'L-01', article: art('11, n.º 1'), duty: t('Aprova a estratégia de segurança cibernética, alinhada com as estratégias globais. A estratégia inclui o apetite ao risco cibernético (n.º 2 e).', 'Approves the cyber security strategy, aligned with the overall strategies. The strategy includes the cyber risk appetite (n.º 2 e).') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 2 a)'), duty: t('Assegura, com a gestão de topo, uma estratégia e um quadro de segurança cibernética sólidos, e a sua implementação.', 'Ensures, with top management, a sound cyber security strategy and framework, and their implementation.') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 2 b)'), duty: t('Garante que a gestão de topo colabora com outras partes interessadas, conforme for relevante e apropriado, para assegurar a resiliência cibernética.', 'Ensures that top management works with other stakeholders, as relevant and appropriate, to ensure cyber resilience.') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 2 c)'), duty: t('Assegura que as responsabilidades de segurança estão claras nos contratos ou acordos de nível de serviço com prestadores terceirizados.', 'Ensures that security responsibilities are clear in contracts or service level agreements with outsourced providers.') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 2 d)'), duty: t('Assegura a realização da auto-avaliação do risco cibernético.', 'Ensures that the cyber risk self-assessment is carried out.') },
  { holder: 'board', source: 'L-01', article: art('13, n.º 2 e)'), duty: t('Assegura a eficácia e a eficiência da auditoria interna na avaliação dos processos sujeitos a risco cibernético, ou no acompanhamento de auditorias e certificações externas.', 'Ensures that internal audit is effective and efficient in assessing processes exposed to cyber risk, or in following up external audits and certifications.') },
  { holder: 'board', source: 'L-01', article: art('53'), duty: t('É informado dos resultados de testes que mostrem deficiências de controlo que não possam ser corrigidas em tempo útil.', 'Is informed of test results that show control deficiencies which cannot be corrected in good time.') },

  { holder: 'management', source: 'L-01', article: art('14, n.º 1'), duty: t('Garante que um executivo sénior é responsável pela implementação da estratégia e da estrutura de gestão do risco e resiliência cibernética.', 'Ensures that a senior executive is responsible for implementing the strategy and structure for cyber risk management and resilience.') },
  { holder: 'management', source: 'L-01', article: art('14, n.º 3'), duty: t('Garante que esse executivo actua com independência, tem acesso directo ao órgão de administração e tem competências, conhecimento e experiência adequados na matéria.', 'Ensures that this executive acts independently, has direct access to the board and has suitable skills, knowledge and experience in the subject.') },
  { holder: 'management', source: 'L-01', article: art('14, n.º 2'), duty: t('Apresenta ao órgão de administração, pelo menos uma vez por ano, um relatório escrito sobre o estado global do risco e da resiliência cibernética.', 'Presents to the board, at least once a year, a written report on the overall state of cyber risk and resilience.') },

  { holder: 'institution', source: 'L-01', article: art('5'), duty: t('Realiza a auto-avaliação do risco e da resiliência cibernética, com referência a 31 de Dezembro, e envia os resultados e o Plano de Remediação ao Banco de Moçambique até 31 de Março do ano seguinte.', 'Carries out the self-assessment of cyber risk and resilience, as at 31 December, and sends the results and the remediation plan to Banco de Moçambique by 31 March of the following year.') },
  { holder: 'institution', source: 'L-01', article: art('9, n.º 1'), duty: t('Integra a gestão do risco cibernético no programa de gestão do risco organizacional.', 'Makes cyber risk management part of the organisational risk management programme.') },
  { holder: 'institution', source: 'L-01', article: art('10 a)'), duty: t('Define com clareza as responsabilidades de todas as funções de gestão e fiscalização, incluindo as linhas de defesa e os comités necessários.', 'Clearly defines the responsibilities of all management and oversight functions, including the lines of defence and the committees needed.') },
  { holder: 'institution', source: 'L-01', article: art('10 b)'), duty: t('Incorpora a gestão do risco cibernético nas suas estruturas, processos e procedimentos de governação e de gestão de risco, incluindo as linhas de reporte directo ao órgão de administração.', 'Builds cyber risk management into its governance and risk management structures, processes and procedures, including the direct reporting lines to the board.') },
  { holder: 'institution', source: 'L-01', article: art('10 c)'), duty: t('Estabelece uma função de segurança cibernética com recursos, autoridade e acesso ao órgão de administração, sempre que aplicável.', 'Establishes a cyber security function with resources, authority and access to the board, whenever applicable.') },
  { holder: 'institution', source: 'L-01', article: art('11, n.º 3'), duty: t('Revê a estratégia de segurança cibernética, pelo menos, uma vez por ano.', 'Reviews the cyber security strategy at least once a year.') },
  { holder: 'institution', source: 'L-01', article: art('12, n.º 1'), duty: t('Define e quantifica, pelo menos uma vez por ano, a tolerância ao risco cibernético, e assegura que é coerente com a estratégia e o apetite ao risco.', 'Defines and quantifies its tolerance for cyber risk at least once a year, and ensures that it is consistent with the strategy and the risk appetite.') },
  { holder: 'institution', source: 'L-01', article: art('12, n.º 2'), duty: t('Estabelece métricas para relatórios técnicos e executivos sobre o seu programa de gestão do risco cibernético.', 'Sets metrics for technical and executive reports on its cyber risk management programme.') },
  { holder: 'institution', source: 'L-01', article: art('16, n.º 1 j)'), duty: t('Mantém a governação e a fiscalização da função de segurança cibernética independentes das operações no seu reporte, para segregar funções e evitar conflitos de interesses.', 'Keeps the governance and oversight of the cyber security function independent of operations in its reporting, to segregate duties and avoid conflicts of interest.') },
  { holder: 'institution', source: 'L-01', article: art('31, n.º 1 b)'), duty: t('Define processos, papéis e responsabilidades para as operações de segurança.', 'Defines processes, roles and responsibilities for security operations.') },
  { holder: 'institution', source: 'L-01', article: art('33'), duty: t('Estabelece um processo de escalonamento atempado para as partes interessadas, sobre actividades suspeitas ou anómalas do sistema ou do comportamento do utilizador.', 'Establishes a timely escalation process to stakeholders, for suspicious or unusual system activity or user behaviour.') },
  { holder: 'institution', source: 'L-01', article: art('40, n.º 4'), duty: t('Define funções e responsabilidades no plano de resposta a incidentes.', 'Defines functions and responsibilities in the incident response plan.') },
  { holder: 'institution', source: 'L-01', article: art('63 a)'), duty: t('Inclui nos contratos com terceiros os papéis e as responsabilidades de cada parte no acesso aos dados.', 'Includes in contracts with third parties the roles and responsibilities of each party on access to data.') },
  { holder: 'institution', source: 'L-02', article: t('Aviso n.º 8/GBM/2025, artigo 8', 'Aviso n.º 8/GBM/2025, article 8'), duty: t('Entrega todos os trimestres a relação dos incidentes, com uma carta assinada por um membro do Conselho de Administração e pelo executivo sénior responsável.', 'Submits the list of incidents every quarter, with a letter signed by a board member and by the senior executive responsible.') },
  { holder: 'institution', source: 'L-07', article: t('Lei n.º 13/2026, artigo 48, n.º 1 i), 2 e 3 i)', 'Lei n.º 13/2026, article 48, n.º 1 i), 2 and 3 i)'), duty: t('Tem um responsável pela segurança da informação, com autoridade para garantir o cumprimento das medidas de segurança.', 'Has a person responsible for information security, with authority to ensure that security measures are followed.') },
  { holder: 'institution', source: 'L-07', article: t('Lei n.º 13/2026, artigo 50, n.º 4', 'Lei n.º 13/2026, article 50, n.º 4'), duty: t('Estabelece um CSIRT institucional.', 'Establishes an institutional CSIRT.') },

  { holder: 'adminHead', source: 'L-07', article: t('Lei n.º 13/2026, artigo 50, n.º 2', 'Lei n.º 13/2026, article 50, n.º 2'), duty: t('Nomeia o responsável e o auditor interno da segurança cibernética.', 'Appoints the person responsible for cyber security and its internal auditor.') },
];

/** What the board does in this model, beyond the letter of the notice (GOV-3). */
export const boardModel: Text[] = [
  t('Aprova o quadro de delegações: quem pode isolar em cada nível, sem esperar por autorização', 'Approves the delegation framework: who may isolate at each level, without waiting for authorisation'),
  t('Aprova, por escrito, a protecção de quem isola de boa-fé', 'Approves, in writing, the protection of whoever isolates in good faith'),
  t('Fixa o apetite ao risco e o limite a partir do qual uma excepção lhe é apresentada', 'Sets the risk appetite and the limit above which an exception is brought to it'),
  t('Delega o acompanhamento do risco cibernético num comité, existente ou novo, com mandato escrito, reunião trimestral e actas. Participam o CISO, a Gestão de Risco e a Auditoria Interna', 'Delegates the monitoring of cyber risk to a committee, existing or new, with written terms of reference, a quarterly meeting and minutes. The CISO, risk management and internal audit attend'),
  t('Recebe todos os trimestres os indicadores e as acções em atraso', 'Receives the indicators and the overdue actions every quarter'),
  t('É informado na primeira hora de um isolamento N4, N5 ou dos mais sensíveis, ou de um incidente crítico', 'Is informed, within the first hour, of an N4, N5 or most sensitive isolation, or of a critical incident'),
  t('Ouve o CISO e a Auditoria Interna sem a presença do CIO, pelo menos uma vez por ano', 'Hears the CISO and internal audit without the CIO present, at least once a year'),
  t('Dá ao CIO e ao CISO acesso directo e independente ao Conselho em matéria de segurança cibernética', 'Gives both the CIO and the CISO direct and independent access to the board on cyber security'),
  t('Participa num exercício por ano', 'Takes part in one exercise a year'),
];

/** The five parts of a mandate (GOV-4), in order. */
export const mandateParts = ['oversight', 'coordination', 'approval', 'reporting', 'escalation'] as const;
export type MandatePart = (typeof mandateParts)[number];
/** `executive`: what the person answers for. `delegated`: what others do every day, under the delegation. */
export type Mandate = Record<MandatePart, { executive: Text; delegated: Text }>;

export const mandates: { cio: Mandate; ciso: Mandate } = {
  cio: {
    oversight: {
      executive: t('Supervisiona a operação e a continuidade da tecnologia, e os controlos de primeira linha', 'Oversees technology operations and continuity, and first-line controls'),
      delegated: t('As equipas técnicas mantêm os registos, as fichas e as consolas, e verificam os seus próprios controlos', 'Technical teams maintain the registers, cards and consoles, and check their own controls'),
    },
    coordination: {
      executive: t('Assegura equipas, meios e fornecedores durante um incidente', 'Ensures that teams, resources and vendors are available during an incident'),
      delegated: t('O comandante do incidente coordena a resposta, minuto a minuto', 'The incident commander coordinates the response, minute by minute'),
    },
    approval: {
      executive: t('Aprova as alterações de emergência e o plano de reposição técnica. Responde pelos isolamentos N1 a N4, salvo os mais sensíveis', 'Approves emergency changes and the technical restoration plan. Is accountable for N1 to N4 isolations, except the most sensitive'),
      delegated: t('O pessoal de turno decide de N1 a N4, cada um no seu nível, sem esperar pelo CIO. Os isolamentos mais sensíveis precisam de um administrador executivo', 'On-duty staff decide from N1 to N4, each at their own level, without waiting for the CIO. The most sensitive isolations need an executive'),
    },
    reporting: {
      executive: t('Reporta directamente à Comissão Executiva sobre serviço e continuidade, e tem acesso independente ao Conselho de Administração em matéria de segurança cibernética. Responde pelo relatório de indisponibilidade de pagamentos', 'Reports directly to the executive committee on service and continuity, with independent access to the board on cyber security. Is accountable for the payment outage report'),
      delegated: t('Os Pagamentos preparam o relatório. O responsável de turno do CSIRT envia-o, com autorização prévia', 'Payments prepares the report. The CSIRT on-duty lead sends it, with prior authorisation'),
    },
    escalation: {
      executive: t('Leva à Comissão Executiva o N5, os isolamentos mais sensíveis e a falta de meios', 'Takes N5, the most sensitive isolations and any lack of resources to the executive committee'),
      delegated: t('O responsável de turno avisa o CIO de imediato, em N3 ou acima, nos isolamentos mais sensíveis e se um serviço de pagamentos parar', 'The on-duty lead tells the CIO at once, at N3 or above, for the most sensitive isolations and if a payment service stops'),
    },
  },
  ciso: {
    oversight: {
      executive: t('Supervisiona o risco cibernético com independência das operações: políticas, testes e eficácia dos controlos', 'Oversees cyber risk independently of operations: policies, tests and how well controls work'),
      delegated: t('O CSIRT entrega registos e indicadores. O CISO consulta os dados directamente, sem pedir autorização ao CIO', 'The CSIRT provides logs and indicators. The CISO reads the data directly, without asking the CIO for authorisation'),
    },
    coordination: {
      executive: t('Responde pela implementação da estratégia e do quadro de gestão do risco cibernético. Coordena os exercícios e a relação com o regulador e os CSIRTs', 'Is accountable for implementing the cyber risk strategy and framework. Coordinates the exercises and the relationship with the regulator and the CSIRTs'),
      delegated: t('O CSIRT, que inclui o SOC, reporta ao CISO, no trabalho diário e nos métodos e normas. As equipas do CIO aplicam os controlos e asseguram a operação diária', "The CSIRT, which includes the SOC, reports to the CISO, in daily work and in methods and standards. The CIO's teams apply the controls and run daily operations"),
    },
    approval: {
      executive: t('Propõe a estratégia e as políticas. Aprova as regras de segurança e os relatórios de incidente', 'Proposes the strategy and policies. Approves security rules and incident reports'),
      delegated: t('O CSIRT escreve as regras. O parecer do CISO sobre N4, N5 e a reposição é escrito e nunca atrasa um isolamento', "The CSIRT writes the rules. The CISO's opinion on N4, N5 and restoration is in writing and never delays an isolation"),
    },
    reporting: {
      executive: t('Reporta directamente à Comissão Executiva e, com acesso independente, ao Conselho de Administração sobre o estado do risco cibernético', 'Reports directly to the executive committee and, with independent access, to the board on the state of cyber risk'),
      delegated: t('O responsável de turno prepara os relatórios de incidente. A Conformidade revê-os e controla os prazos', 'The on-duty lead prepares the incident reports. Compliance reviews them and tracks deadlines'),
    },
    escalation: {
      executive: t('Leva ao Conselho, sem passar pelo CIO, o risco acima do apetite e as falhas sem correcção em tempo útil', 'Takes risk above appetite, and flaws that cannot be fixed in time, to the board without going through the CIO'),
      delegated: t('O responsável de turno avisa o CISO de imediato, em N2 ou acima, nos isolamentos mais sensíveis ou se um isolamento for recusado ou atrasado', 'The on-duty lead tells the CISO at once, at N2 or above, for the most sensitive isolations, or if an isolation is refused or delayed'),
    },
  },
};

/** Who tells whom, and how fast (GOV-6). Times are proposals. */
export const escalation: { trigger: Text; from: RoleId; to: RoleId[]; when: Text }[] = [
  { trigger: t('Isolamento N1 ou N2', 'N1 or N2 isolation'), from: 'csirt', to: ['commander', 'owner', 'ciso'], when: t('De imediato em N2. Em N1, até ao fim do turno', 'At once for N2. For N1, by the end of the shift') },
  { trigger: t('Um serviço de pagamentos pára, em qualquer nível', 'A payment service stops, at any level'), from: 'commander', to: ['payments', 'cio', 'compliance', 'owner'], when: t('De imediato: o prazo de reporte conta desde o início da indisponibilidade', 'At once: the reporting deadline counts from the start of the outage') },
  { trigger: t('Isolamento N3, ou incidente de nível alto', 'N3 isolation, or a high-level incident'), from: 'commander', to: ['cio', 'ciso', 'executives', 'owner'], when: t('De imediato', 'At once') },
  { trigger: t('Isolamento N4, N5 ou dos mais sensíveis, ou incidente crítico', 'N4, N5 or most sensitive isolation, or a critical incident'), from: 'commander', to: ['executives', 'cio', 'ciso', 'owner', 'compliance'], when: t('De imediato', 'At once') },
  { trigger: t('Os mesmos casos, para o Conselho', 'The same cases, to the board'), from: 'executives', to: ['board'], when: t('Na primeira hora', 'Within the first hour') },
  { trigger: t('Um isolamento é recusado ou atrasado', 'An isolation is refused or delayed'), from: 'commander', to: ['ciso', 'cio', 'executives'], when: t('De imediato', 'At once') },
  { trigger: t('Prazo de reporte em risco', 'Reporting deadline at risk'), from: 'compliance', to: ['ciso', 'executives'], when: t('Logo que o risco seja identificado', 'As soon as the risk is identified') },
  { trigger: t('Risco residual acima do limite do responsável de negócio', "Residual risk above the business owner's limit"), from: 'owner', to: ['executives', 'ciso', 'risk'], when: t('Antes de repor', 'Before restoring') },
  { trigger: t('Risco acima do apetite, ou desacordo entre CIO e CISO por resolver', 'Risk above appetite, or an unresolved disagreement between CIO and CISO'), from: 'ciso', to: ['executives', 'board'], when: t('Sem esperar pela reunião seguinte', 'Without waiting for the next meeting') },
  { trigger: t('Teste com falhas que não se corrigem em tempo útil', 'Test with flaws that cannot be fixed in time'), from: 'ciso', to: ['board'], when: t('Logo que se conheça o resultado', 'As soon as the result is known') },
  { trigger: t('Um fornecedor isola, falha ou suspeita de um ataque', 'A vendor isolates, fails or suspects an attack'), from: 'vendors', to: ['commander'], when: t('De imediato, pela linha de urgência', 'At once, through the emergency line') },
];

/** Duties that one person may not hold together (GOV-7). The build stops if the two sides share a role. */
export const segregation: { one: Text; oneRoles: RoleId[]; other: Text; otherRoles: RoleId[]; safeguard: Text }[] = [
  {
    one: t('Autorizar N4, N5 ou um isolamento dos mais sensíveis', 'Authorise an N4, N5 or most sensitive isolation'), oneRoles: ['commander', 'executives'],
    other: t('Executá-lo', 'Carry it out'), otherRoles: ['infrastructure', 'applications', 'vendors'],
    safeguard: t('Em N4, os responsáveis de turno do CSIRT e da infra-estrutura autorizam em conjunto, e outro técnico executa. Em N3, o responsável de turno do CSIRT autoriza e a equipa técnica executa. Em N1 e N2, o analista pode fazer as duas coisas, e o responsável de turno revê até ao fim do turno', 'At N4, the CSIRT and infrastructure on-duty leads authorise together, and another engineer carries it out. At N3, the CSIRT on-duty lead authorises and the technical team carries it out. At N1 and N2, the analyst may do both, and the on-duty lead reviews it by the end of the shift'),
  },
  {
    one: t('Isolar um serviço', 'Isolate a service'), oneRoles: ['commander', 'csirt', 'infrastructure', 'applications', 'vendors'],
    other: t('Decidir a sua reposição', 'Decide to restore it'), otherRoles: ['owner', 'executives'],
    safeguard: t('Se o responsável de negócio dirigir a equipa que isolou, o CISO dá parecer escrito antes da reposição. Em N5 e nos isolamentos mais sensíveis, o administrador executivo de turno autoriza os dois, mas não os executa, e precisa sempre desse parecer para repor', 'If the business owner leads the team that isolated it, the CISO gives a written opinion before restoration. At N5 and for the most sensitive isolations, the on-duty executive authorises both but carries out neither, and always needs that opinion to restore'),
  },
  {
    one: t('Escrever uma regra automática', 'Write an automatic rule'), oneRoles: ['csirt'],
    other: t('Aprová-la', 'Approve it'), otherRoles: ['ciso'],
    safeguard: t('A regra fica com autor, aprovador e data', 'The rule records its author, approver and date'),
  },
  {
    one: t('Preparar um relatório de incidente', 'Prepare an incident report'), oneRoles: ['commander', 'csirt'],
    other: t('Revê-lo e aprová-lo', 'Review and approve it'), otherRoles: ['compliance', 'ciso'],
    safeguard: t('De noite, o preliminar segue com autorização prévia e é revisto no mesmo dia', 'At night, the preliminary report goes out with prior authorisation and is reviewed the same day'),
  },
  {
    one: t('Operar sistemas e responder ao incidente', 'Run systems and respond to the incident'), oneRoles: ['cio', 'commander', 'csirt', 'infrastructure', 'applications'],
    other: t('Supervisionar o risco', 'Oversee the risk'), otherRoles: ['ciso', 'risk', 'compliance'],
    safeguard: t('O CISO não reporta ao CIO e não entra na escala do CSIRT. São as equipas do CIO que aplicam os controlos. Como o CSIRT, que inclui o SOC, reporta ao CISO, a Gestão de Risco e a Auditoria Interna avaliam o seu trabalho com independência', "The CISO does not report to the CIO and is not on the CSIRT rota. The CIO's teams apply the controls. Because the CSIRT, which includes the SOC, reports to the CISO, risk management and internal audit assess its work independently"),
  },
  {
    one: t('Aceitar o risco', 'Accept the risk'), oneRoles: ['owner'],
    other: t('Dar parecer sobre ele', 'Give an opinion on it'), otherRoles: ['csirt', 'ciso', 'risk'],
    safeguard: t('Um parecer contrário leva a decisão ao nível superior', 'An opinion against it takes the decision one level up'),
  },
  {
    one: t('Definir e supervisionar controlos', 'Set and oversee controls'), oneRoles: ['ciso', 'risk', 'compliance'],
    other: t('Avaliá-los com independência', 'Assess them independently'), otherRoles: ['audit'],
    safeguard: t('A Auditoria Interna reporta ao Conselho de Administração ou ao seu comité', 'Internal audit reports to the board or its committee'),
  },
];

/** Who may accept a residual risk (GOV-8). The limits belong to each Institution. */
export const riskAcceptance: { risk: Text; decides: RoleId; opinion: RoleId[]; record: Text }[] = [
  { risk: t('Dentro da tolerância do serviço', "Within the service's tolerance"), decides: 'owner', opinion: ['csirt'], record: t('Registo de riscos, com data de reavaliação', 'Risk register, with a reassessment date') },
  { risk: t('Acima da tolerância, mas dentro do apetite', 'Above tolerance, but within appetite'), decides: 'executives', opinion: ['ciso', 'risk'], record: t('Acta da Comissão Executiva, com plano e prazo', 'Executive committee minutes, with a plan and a deadline') },
  { risk: t('Acima do apetite', 'Above appetite'), decides: 'board', opinion: ['ciso', 'risk', 'executives'], record: t('Acta do Conselho ou do seu comité, com limite de tempo', 'Minutes of the board or its committee, with a time limit') },
];
