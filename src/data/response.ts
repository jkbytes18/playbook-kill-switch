import type { PageId } from './routes.ts';
import { t, type Text } from './types.ts';

/** The four phases (PB-1). The CSF 2.0 Functions come from table 1 of source F-01; the rest is our recommendation. */
export interface Phase {
  page: PageId;
  goal: Text;
  functions: Text;
}
export const phases: Phase[] = [
  { page: 'preparation', goal: t('Ter registos, pessoas, acessos e acções de isolamento prontos', 'Have registers, people, access and isolation actions ready'), functions: t('Governar (Govern), Identificar (Identify) e Proteger (Protect)', 'Govern, Identify and Protect') },
  { page: 'detectionAnalysis', goal: t('Determinar rapidamente o que se passa e qual a gravidade', 'Understand quickly what is happening and how severe it is'), functions: t('Detectar (Detect) e Identificar, na parte da melhoria', 'Detect, and the improvement part of Identify') },
  { page: 'containment', goal: t('Isolar, limpar e repor com segurança', 'Isolate, clean up and restore safely'), functions: t('Responder (Respond), Recuperar (Recover) e Identificar, na parte da melhoria', 'Respond, Recover, and the improvement part of Identify') },
  { page: 'postIncident', goal: t('Fechar os reportes e corrigir o que falhou', 'Close the reports and fix what failed'), functions: t('Identificar, na parte da melhoria', 'The improvement part of Identify') },
];

/** From alert to lessons (DES-6). `short` is the wording inside the diagram. */
export const incidentFlow: { short: Text; detail: Text }[] = [
  { short: t('Alerta e hora de início', 'Alert and start time'), detail: t('Anote quem viu, o quê e quando. Os prazos legais contam da ocorrência.', 'Write down who saw what, and when. Legal deadlines count from the occurrence.') },
  { short: t('Avaliar: é real? O que atinge?', 'Triage: is it real? What does it hit?'), detail: t('Procure a interface no registo e abra a ficha de isolamento.', 'Find the endpoint in the register and open the isolation card.') },
  { short: t('Decidir o nível de isolamento', 'Decide the isolation level'), detail: t('Escolha o menor isolamento que contém o ataque, de N1 a N5.', 'Choose the smallest isolation that contains the attack, from N1 to N5.') },
  { short: t('Isolar e confirmar', 'Isolate and confirm'), detail: t('Preserve as provas, isole e teste de fora e de dentro.', 'Preserve evidence, isolate, and test from outside and inside.') },
  { short: t('Classificar e reportar', 'Classify and report'), detail: t('Em paralelo com o isolamento: veja a gravidade, os prazos e quem avisar.', 'In parallel with the isolation: check severity, deadlines and who to tell.') },
  { short: t('Erradicar', 'Eradicate'), detail: t('Feche a entrada, renove credenciais e retire tudo o que o atacante deixou.', 'Close the entry point, renew credentials and remove everything the attacker left.') },
  { short: t('Repor por partes', 'Restore in parts'), detail: t('Reponha pela ordem do registo, com monitorização reforçada.', 'Restore in the order of the register, under heightened monitoring.') },
  { short: t('Aprender e corrigir', 'Learn and fix'), detail: t('Actualize registos, fichas, regras e contratos.', 'Update registers, cards, rules and contracts.') },
];

/** Severity levels of the regulator: Annex 3 of source L-02, in our own short wording (PB-2). */
export const severity: { rating: 'critical' | 'high' | 'medium' | 'low'; outage: Text; clients: Text; resources: Text; reputation: Text; loss: Text; report: Text }[] = [
  {
    rating: 'critical', outage: t('200% ou mais do RTO ou SLA', '200% of the RTO or SLA, or more'), clients: t('25% ou mais', '25% or more'),
    resources: t('Activa o plano de continuidade de negócio', 'Triggers the business continuity plan'),
    reputation: t('Exposição negativa internacional, ou reclamações que se repetem sobre o mesmo serviço', 'Negative international coverage, or complaints that keep recurring about the same service'),
    loss: t('0,50% ou mais dos fundos próprios de base (Tier 1)', '0.50% or more of Tier 1 capital'), report: t('Sim', 'Yes'),
  },
  {
    rating: 'high', outage: t('De 100% a menos de 200% do RTO ou SLA', 'From 100% to under 200% of the RTO or SLA'), clients: t('De 10% a menos de 25%', 'From 10% to under 25%'),
    resources: t('Precisa de recursos externos', 'Needs external resources'),
    reputation: t('Ampla exposição negativa nacional, ou muitas reclamações sobre o mesmo serviço', 'Wide negative national coverage, or many complaints about the same service'),
    loss: t('De 0,20% a menos de 0,50%', 'From 0.20% to under 0.50%'), report: t('Sim', 'Yes'),
  },
  {
    rating: 'medium', outage: t('De 50% a menos de 100% do RTO', 'From 50% to under 100% of the RTO'), clients: t('De 5% a menos de 10%', 'From 5% to under 10%'),
    resources: t('Resolve-se com recursos internos', 'Solved with internal resources'),
    reputation: t('Exposição negativa nacional limitada, ou reclamações pontuais', 'Limited negative national coverage, or occasional complaints'),
    loss: t('De 0,10% a menos de 0,20%', 'From 0.10% to under 0.20%'), report: t('Sim', 'Yes'),
  },
  {
    rating: 'low', outage: t('Menos de 50% do RTO', 'Under 50% of the RTO'), clients: t('Menos de 5%', 'Under 5%'),
    resources: t('Mínimo de recursos internos', 'Minimal internal resources'),
    reputation: t('Sem repercussão, com reclamações isoladas', 'No coverage, with isolated complaints'),
    loss: t('Menos de 0,10%', 'Under 0.10%'), report: t('Não, pelo Aviso n.º 8/GBM/2025. Se for cibernético, confirme [A CONFIRMAR]. Documente sempre', 'No, under Aviso n.º 8/GBM/2025. If cyber, confirm [TO CONFIRM]. Always document it'),
  },
];

/** Detection tools (PB-3). Generic categories, never products. Our recommendation. */
export const tools: { name: Text; purpose: Text; detects: Text; cut: Text; cheaper: Text }[] = [
  { name: t('SIEM', 'SIEM'), purpose: t('Reúne e correlaciona registos de toda a Instituição', 'Gathers and correlates logs from the whole Institution'), detects: t('Padrões entre sistemas, como a mesma conta em muitos servidores', 'Patterns across systems, such as one account on many servers'), cut: t('Só através do SOAR', 'Only through SOAR'), cheaper: t('Servidor central de registos com 10 alertas bem escolhidos', 'Central log server with 10 well-chosen alerts') },
  { name: t('SOAR', 'SOAR'), purpose: t('Executa passos preparados a partir de um alerta', 'Runs prepared steps from an alert'), detects: t('Nada por si só. Acelera a avaliação', 'Nothing by itself. Speeds up triage'), cut: t('Sim: N1, e N2 já testado e aprovado', 'Yes: N1, and N2 if already tested and approved'), cheaper: t('Scripts revistos por duas pessoas, com a ficha ao lado', 'Scripts reviewed by two people, with the card at hand') },
  { name: t('EDR e XDR', 'EDR and XDR'), purpose: t('Monitoriza postos e servidores', 'Monitors workstations and servers'), detects: t('Malware, ferramentas do atacante e movimento lateral', 'Malware, attacker tools and lateral movement'), cut: t('Sim: isola um posto ou servidor (N1)', 'Yes: isolates a workstation or server (N1)'), cheaper: t('Protecção incluída no sistema operativo, gerida num só local', 'Protection built into the operating system, managed in one place') },
  { name: t('NDR', 'NDR'), purpose: t('Analisa o tráfego de rede', 'Analyses network traffic'), detects: t('Ligações de comando, cópias grandes de dados e equipamentos sem agente', 'Command connections, large data copies and devices with no agent'), cut: t('Sim, com a firewall', 'Yes, with the firewall'), cheaper: t('Registos da firewall e do DNS, vistos todos os dias', 'Firewall and DNS logs, reviewed every day') },
  { name: t('UEBA', 'UEBA'), purpose: t('Aprende o uso normal de contas e equipamentos', 'Learns the normal use of accounts and devices'), detects: t('Contas roubadas e abuso interno', 'Stolen accounts and insider abuse'), cut: t('Propõe. Uma pessoa confirma', 'It proposes. A person confirms'), cheaper: t('Alertas por hora, país e volume fora do normal', 'Alerts for unusual hour, country and volume') },
  { name: t('WAF e segurança de APIs', 'WAF and API security'), purpose: t('Filtra pedidos a portais, aplicações e APIs', 'Filters requests to portals, apps and APIs'), detects: t('Exploração de falhas, robôs e abuso de rotas', 'Exploitation of flaws, bots and abuse of routes'), cut: t('Sim: rota, chave ou canal (N1 e N2)', 'Yes: route, key or channel (N1 and N2)'), cheaper: t('Limites de pedidos na gateway, com regra de recusa pronta', 'Request limits on the gateway, with a refusal rule ready') },
  { name: t('Detecção de ameaças à identidade', 'Identity threat detection'), purpose: t('Monitoriza o directório e o início de sessão único', 'Monitors the directory and single sign-on'), detects: t('Permissões novas, tokens roubados e contas criadas pelo atacante', 'New permissions, stolen tokens and accounts created by the attacker'), cut: t('Sim: conta e sessão (N1)', 'Yes: account and session (N1)'), cheaper: t('Alerta para cada alteração aos grupos de administração', 'An alert for every change to admin groups') },
  { name: t('PAM', 'PAM'), purpose: t('Guarda e entrega acessos de administração', 'Keeps and issues admin access'), detects: t('Uso de acesso privilegiado fora do normal', 'Unusual use of privileged access'), cut: t('Sim: termina sessões e bloqueia credenciais', 'Yes: ends sessions and blocks credentials'), cheaper: t('Cofre de credenciais, com dupla aprovação e MFA', 'Credential vault with double approval and MFA') },
  { name: t('Segurança do correio', 'Email security'), purpose: t('Filtra mensagens que entram e saem', 'Filters incoming and outgoing messages'), detects: t('Phishing, anexos maliciosos e remetentes falsos', 'Phishing, malicious attachments and fake senders'), cut: t('Sim: retira mensagens e bloqueia remetentes', 'Yes: removes messages and blocks senders'), cheaper: t('SPF, DKIM e DMARC activos, e um botão para denunciar', 'SPF, DKIM and DMARC active, and a report button') },
  { name: t('DLP', 'DLP'), purpose: t('Controla a saída de dados sensíveis', 'Controls the outflow of sensitive data'), detects: t('Envio ou cópia de dados de clientes', 'Sending or copying of client data'), cut: t('Sim: pára o envio. Confirme antes de alargar', 'Yes: stops the transfer. Confirm before widening'), cheaper: t('Portas USB bloqueadas e limite ao tamanho dos envios', 'USB ports blocked and a limit on transfer size') },
  { name: t('Informação sobre ameaças', 'Threat intelligence'), purpose: t('Traz indicadores e avisos externos', 'Brings in indicators and warnings from outside'), detects: t('Endereços, ficheiros e técnicas já vistos noutros casos', 'Addresses, files and techniques already seen elsewhere'), cut: t('Não por si só. Alimenta as regras', 'Not by itself. It feeds the rules'), cheaper: t('Avisos do CSIRT Nacional e partilha entre CSIRTs', 'Warnings from the National CSIRT and sharing between CSIRTs') },
  { name: t('Monitorização de fraude', 'Fraud monitoring'), purpose: t('Avalia transacções e comportamento de clientes', 'Assesses transactions and client behaviour'), detects: t('Contas usurpadas, transferências em série e contas de passagem', 'Account takeover, serial transfers and mule accounts'), cut: t('Sim: retém a transacção ou bloqueia a conta', 'Yes: holds the transaction or blocks the account'), cheaper: t('Limites por conta e por hora, com chamada de confirmação', 'Limits per account and per hour, with a confirmation call') },
  { name: t('Gestão da superfície de ataque', 'Attack surface management'), purpose: t('Procura o que está exposto na Internet', 'Looks for what is exposed to the Internet'), detects: t('Interfaces esquecidas e fora do registo', 'Forgotten endpoints missing from the register'), cut: t('Não. Corrige o registo', 'No. It corrects the register'), cheaper: t('Comparar todos os meses DNS e certificados com o registo', 'Compare DNS and certificates with the register every month') },
  { name: t('Engano (deception)', 'Deception'), purpose: t('Coloca contas e sistemas falsos como armadilha', 'Places fake accounts and systems as traps'), detects: t('Quem acede ao que ninguém devia usar', 'Anyone who touches what nobody should use'), cut: t('Sim: é um sinal forte para N1', 'Yes: it is a strong signal for N1'), cheaper: t('Uma conta de administração falsa, com alerta', 'One fake admin account, with an alert') },
  { name: t('Análise forense', 'Forensics'), purpose: t('Recolhe e examina provas', 'Collects and examines evidence'), detects: t('A entrada, o percurso e o que foi levado', 'The entry point, the path and what was taken'), cut: t('Não. Confirma se o isolamento foi suficiente', 'No. Confirms whether the isolation was enough'), cheaper: t('Contrato de urgência previamente assinado, e discos próprios para cópias', 'Emergency contract signed beforehand, and dedicated disks for copies') },
];
