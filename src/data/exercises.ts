import type { PageId } from './routes.ts';
import { t, type Text } from './types.ts';

/** Drill calendar (PB-7). Frequencies are recommendations; the legal minimum is stated on the page with its article. */
export const calendar: { when: Text; kind: Text; what: Text; who: Text }[] = [
  { when: t('Todas as semanas', 'Every week'), kind: t('Contactos', 'Contacts'), what: t('Ligue a dois números da escala, fora do horário de expediente. Anote quem atende e em quanto tempo', 'Call two numbers on the rota, out of hours. Note who answers and how fast'), who: t('SOC', 'SOC') },
  { when: t('Todos os meses', 'Every month'), kind: t('Técnico', 'Technical'), what: t('Isole e reponha uma interface N1 ou N2 em ambiente de teste, com a ficha e um cronómetro', 'Isolate and restore one N1 or N2 endpoint in a test environment, with the card and a stopwatch'), who: t('SOC e responsável técnico', 'SOC and technical owner') },
  { when: t('Todos os trimestres', 'Every quarter'), kind: t('De mesa', 'Tabletop'), what: t('Discuta um cenário em 60 a 90 minutos, com os prazos de reporte à vista', 'Discuss one scenario in 60 to 90 minutes, with the reporting deadlines in view'), who: t('CSIRT, pagamentos, conformidade, jurídico, comunicação', 'CSIRT, payments, compliance, legal, communications') },
  { when: t('Todos os semestres', 'Every six months'), kind: t('Real, limitado', 'Live, limited'), what: t('Isole uma interface real de baixo risco, em janela anunciada, e teste o acesso fora da rede', 'Isolate one real, low-risk endpoint in an announced window, and test out-of-band access'), who: t('CSIRT, infra-estrutura e fornecedor', 'CSIRT, infrastructure and vendor') },
  { when: t('Todos os anos', 'Every year'), kind: t('Completo', 'Full'), what: t('Simule um ataque do alerta à reposição, com N4 ou N5 simulado, a Comissão Executiva presente e um membro do Conselho de Administração', 'Simulate an attack from alert to restoration, with a simulated N4 or N5, the executive committee present and a board member'), who: t('Todas as funções. A Auditoria Interna observa', 'All roles. Internal audit observes') },
];

/** Three AI-attack scenarios (PB-7). Fictional. They describe what the team sees, never how to attack. */
export interface Scenario {
  id: string;
  title: Text;
  start: Text;
  events: { minute: number; text: Text }[];
  questions: Text[];
  good: Text;
  cards: string[];
  threats: string[];
}
export const scenarios: Scenario[] = [
  {
    id: 'cenario-voz', title: t('A voz do administrador', "The executive's voice"),
    start: t('Sexta-feira, 17h40. O analista de turno está sozinho.', 'Friday, 17:40. The on-duty analyst is alone.'),
    events: [
      { minute: 0, text: t('Uma chamada com a voz de um administrador executivo pede para reabrir o acesso remoto de um fornecedor, bloqueado nessa manhã.', 'A call in the voice of an executive asks to reopen the remote access of a vendor, blocked that morning.') },
      { minute: 4, text: t('Chega uma mensagem muito urgente, com a "autorização" em imagem.', 'A very urgent message arrives, with the "authorisation" as an image.') },
      { minute: 9, text: t('A tesouraria informa que recebeu uma videochamada semelhante, a pedir uma transferência.', 'Treasury says it received a similar video call, asking for a transfer.') },
      { minute: 20, text: t('O número da escala do administrador atende: não fez nenhum pedido.', "The executive's number on the rota answers: no such request was made.") },
    ],
    questions: [
      t('Quem pode ordenar a reposição, e como se confirma a identidade?', 'Who can order a restoration, and how is identity confirmed?'),
      t('O que diz o analista para terminar a chamada sem ceder?', 'What does the analyst say to end the call without giving in?'),
      t('Que contas se bloqueiam e que canais se suspendem de imediato?', 'Which accounts are blocked and which channels are suspended at once?'),
      t('Que outras equipas são avisadas, e por que canal?', 'Which other teams are warned, and over which channel?'),
    ],
    good: t('O analista desliga, liga de volta para o número da escala e pede a palavra de código. Nada é reposto. A tentativa é tratada como parte do ataque.', 'The analyst hangs up, calls back the number on the rota and asks for the code word. Nothing is restored. The attempt is treated as part of the attack.'),
    cards: ['remote-access', 'identity'], threats: ['deepfake-fraud'],
  },
  {
    id: 'cenario-agente', title: t('O agente que não dorme', 'The agent that never sleeps'),
    start: t('Domingo, 03h10. Há um analista de turno e um técnico em regime de disponibilidade.', 'Sunday, 03:10. One analyst is on duty and one engineer on call.'),
    events: [
      { minute: 0, text: t('A gateway mostra milhares de pedidos às APIs públicas, com pequenas variações, sem pausas.', 'The gateway shows thousands of requests to the public APIs, with small variations and no pauses.') },
      { minute: 6, text: t('O analista bloqueia uma chave. Em menos de um minuto, os pedidos continuam com outra.', 'The analyst blocks one key. In less than a minute, the requests continue with another.') },
      { minute: 11, text: t('Uma conta de serviço da camada de integração inicia sessão num servidor onde nunca entrou.', 'A service account of the integration layer logs in to a server it has never used.') },
      { minute: 15, text: t('O responsável de turno não atende.', 'The on-duty lead does not answer.') },
      { minute: 25, text: t('Se a API foi suspensa: uma fintech telefona a reclamar de pagamentos recusados.', 'If the API was suspended: a fintech calls to complain about refused payments.') },
    ],
    questions: [
      t('Quando deixa o N1 de ser suficiente?', 'When is N1 no longer enough?'),
      t('Quem decide quando o responsável de turno não responde?', 'Who decides when the on-duty lead does not reply?'),
      t('A camada de integração exige duas pessoas: quem são, a esta hora?', 'The integration layer needs two people: who are they, at this hour?'),
      t('Que prazos de reporte começam a contar, e em que minuto?', 'Which reporting deadlines start to run, and at which minute?'),
    ],
    good: t('O analista passa a N2 e suspende as APIs públicas com a regra preparada. Chama o substituto do responsável de turno e o administrador executivo de turno, que autorizam o bloqueio da conta de serviço, e pede aos Pagamentos que iniciem o relatório preliminar no minuto da suspensão.', "The analyst moves to N2 and suspends the public APIs with the prepared rule. The analyst calls the on-duty lead's deputy and the on-duty executive, who authorise blocking the service account. The analyst asks payments to start the preliminary report the minute the service is suspended."),
    cards: ['public-apis', 'integration', 'identity'], threats: ['autonomous-agents', 'vulnerability-exploitation'],
  },
  {
    id: 'cenario-assistente', title: t('O assistente que obedece a estranhos', 'The assistant that obeys strangers'),
    start: t('Terça-feira, 10h20. O assistente de IA atende clientes no sítio da Instituição.', "Tuesday, 10:20. The AI assistant is serving clients on the Institution's website."),
    events: [
      { minute: 0, text: t('Um cliente publica uma imagem: o assistente mostrou-lhe dados que não eram seus.', 'A client posts an image: the assistant showed data that was not theirs.') },
      { minute: 8, text: t('Os registos mostram respostas anormais desde a véspera.', 'The logs show abnormal answers since the day before.') },
      { minute: 14, text: t('Um agente de IA interno, ligado à mesma base de conhecimento, tentou enviar um ficheiro para fora.', 'An internal AI agent, connected to the same knowledge base, tried to send a file outside.') },
      { minute: 30, text: t('Um jornalista pergunta se houve fuga de dados.', 'A journalist asks whether data has leaked.') },
    ],
    questions: [
      t('Quem pode desligar o assistente, e quanto demora?', 'Who can switch off the assistant, and how long does it take?'),
      t('A que dados e sistemas tem acesso a conta do assistente?', "Which data and systems can the assistant's account reach?"),
      t('A partir de quando conta o prazo do incidente: de hoje ou da véspera?', 'From what time does the incident deadline count: today or the day before?'),
      t('O que se diz aos clientes afectados, e o que não se diz ao jornalista?', 'What are affected clients told, and what is the journalist not told?'),
    ],
    good: t('O assistente e o agente são desligados através das suas contas de serviço. O prazo conta a partir da véspera. Os clientes afectados são avisados com clareza, sem promessas por confirmar.', 'The assistant and the agent are switched off through their service accounts. The deadline counts from the day before. Affected clients are told clearly, with no unconfirmed promises.'),
    cards: ['ai-assistants', 'ai-agents'], threats: ['ai-system-attacks'],
  },
];

/** 30, 60 and 90 days, and the minimum version (PB-8). Recommendations. */
export const plan: { id: string; title: Text; result: Text; steps: { text: Text; page?: PageId }[] }[] = [
  {
    id: 'd30', title: t('Dias 1 a 30: ver e poder isolar', 'Days 1 to 30: see and be able to isolate'),
    result: t('As 10 interfaces mais críticas podem ser isoladas a qualquer hora.', 'The 10 most critical endpoints can be isolated at any hour.'),
    steps: [
      { text: t('Nomeie um responsável e um substituto, com mandato escrito da Comissão Executiva. Indique quem é o CIO, o CISO e o responsável de negócio de cada interface.', 'Name an owner and a deputy, with a written mandate from the executive committee. State who the CIO, the CISO and the business owner of each endpoint are.'), page: 'roles' },
      { text: t('Registe as 10 interfaces mais críticas, externas e internas.', 'Register the 10 most critical endpoints, external and internal.'), page: 'registers' },
      { text: t('Submeta ao Conselho de Administração o quadro de delegações: quem isola em cada nível sem pedir autorização.', 'Take the delegation framework to the board: who isolates at each level without asking for authorisation.'), page: 'decision' },
      { text: t('Imprima as fichas dessas interfaces e a página de emergência.', 'Print the cards for those endpoints and the emergency page.'), page: 'emergency' },
      { text: t('Crie o canal alternativo e a palavra de código.', 'Create the alternative channel and the code word.'), page: 'protect' },
      { text: t('Teste o envio de um relatório ao regulador, fora do horário de expediente.', 'Test sending a report to the regulator, out of hours.'), page: 'notifications' },
    ],
  },
  {
    id: 'd60', title: t('Dias 31 a 60: testar e acelerar', 'Days 31 to 60: test and speed up'),
    result: t('Cada ficha crítica foi testada e tem um tempo medido.', 'Every critical card has been tested and has a measured time.'),
    steps: [
      { text: t('Complete os dois registos e compare-os com uma pesquisa de rede.', 'Complete both registers and compare them with a network scan.'), page: 'registers' },
      { text: t('Teste as 10 fichas em ambiente de teste e anote os minutos.', 'Test the 10 cards in a test environment and note the minutes.'), page: 'exercises' },
      { text: t('Prepare as regras de isolamento e aprove-as como alterações de emergência.', 'Prepare the isolation rules and approve them as emergency changes.'), page: 'reduceTime' },
      { text: t('Peça aos fornecedores uma cláusula de isolamento, com prazo e contacto 24 horas.', 'Ask vendors for an isolation clause, with a time limit and a 24-hour contact.'), page: 'roles' },
      { text: t('Aprove as mensagens para clientes.', 'Approve the messages for clients.'), page: 'clientCommunication' },
    ],
  },
  {
    id: 'd90', title: t('Dias 61 a 90: provar que funciona', 'Days 61 to 90: prove that it works'),
    result: t('Um exercício completo mostra o tempo real, do alerta ao isolamento confirmado.', 'A full exercise shows the real time, from alert to confirmed isolation.'),
    steps: [
      { text: t('Isole uma interface real de baixo risco e reponha-a.', 'Isolate one real, low-risk endpoint and restore it.'), page: 'restore' },
      { text: t('Faça um exercício de mesa com a Comissão Executiva.', 'Hold a tabletop exercise with the executive committee.'), page: 'exercises' },
      { text: t('Associe os alertas às fichas e automatize só o N1.', 'Link alerts to the cards and automate N1 only.'), page: 'reduceTime' },
      { text: t('Apresente os indicadores e as falhas ao Conselho de Administração, com o parecer do CISO.', 'Present the indicators and the gaps to the board, with the opinion of the CISO.'), page: 'roles' },
      { text: t('Marque a revisão trimestral dos registos e o calendário do ano.', 'Schedule the quarterly review of the registers and the calendar for the year.') },
    ],
  },
];

/** Answers are worth 0, 1 or 2 points. Nothing is sent or kept (PB-8). */
export const selfAssessment: { question: Text; page: PageId }[] = [
  { question: t('As interfaces críticas, externas e internas, estão todas num registo, com o respectivo responsável?', 'Are all critical endpoints, external and internal, in a register with an owner?'), page: 'registers' },
  { question: t('Há uma ficha de isolamento para cada uma?', 'Is there an isolation card for each one?'), page: 'killSwitch' },
  { question: t('Está escrito que o analista de turno pode isolar em N1 e N2 sem pedir autorização, salvo nos isolamentos mais sensíveis?', 'Is it stated in writing that the on-duty analyst may isolate at N1 and N2 without asking for authorisation, except the most sensitive isolations?'), page: 'decision' },
  { question: t('Há sempre alguém de turno ou em regime de disponibilidade, com substituto?', 'Is there always someone on duty or on call, with a deputy?'), page: 'roles' },
  { question: t('Conhece o tempo medido, do alerta ao isolamento confirmado?', 'Do you know the measured time, from alert to confirmed isolation?'), page: 'reduceTime' },
  { question: t('A consola de isolamento funciona com a rede principal desligada?', 'Does the isolation console work with the main network off?'), page: 'protect' },
  { question: t('Uma ordem por voz ou vídeo é sempre confirmada por chamada de volta?', 'Is an order by voice or video always confirmed by calling back?'), page: 'protect' },
  { question: t('Consegue enviar o relatório de indisponibilidade de pagamentos dentro do prazo, de noite?', 'Can you send the payment outage report within the deadline, at night?'), page: 'notifications' },
  { question: t('As mensagens para clientes estão previamente aprovadas?', 'Are the messages for clients approved in advance?'), page: 'clientCommunication' },
  { question: t('Existem cópias de segurança desligadas da rede, com reposição testada?', 'Are there offline backups, with tested restoration?'), page: 'restore' },
  { question: t('Os contratos com os fornecedores indicam em quanto tempo isolam?', 'Do vendor contracts state how quickly the vendors isolate?'), page: 'reduceTime' },
  { question: t('Houve um exercício com um ataque de IA no último ano?', 'Was there an exercise with an AI attack in the last year?'), page: 'exercises' },
];
export const answers = [
  { points: 0, name: t('Não', 'No') },
  { points: 1, name: t('Em parte', 'Partly') },
  { points: 2, name: t('Sim, e testado', 'Yes, and tested') },
] as const;
/** From the lowest score to the highest. `from` is the lowest number of points for that result. */
export const results: { from: number; name: Text; advice: Text }[] = [
  { from: 0, name: t('Início', 'Starting'), advice: t('Comece pela versão mínima. Trate primeiro das respostas "Não".', 'Start with the minimum version. Deal with the "No" answers first.') },
  { from: 9, name: t('Em construção', 'Building'), advice: t('A base existe. Teste as fichas e meça os tempos.', 'The base is there. Test the cards and measure the times.') },
  { from: 17, name: t('Pronto para testes reais', 'Ready for live testing'), advice: t('Faça um exercício completo e um isolamento real limitado.', 'Hold a full exercise and one limited live isolation.') },
  { from: 22, name: t('Maduro', 'Mature'), advice: t('Mantenha os testes e procure o que ainda não está no registo.', 'Keep testing and look for what is still missing from the register.') },
];
