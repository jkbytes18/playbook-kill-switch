import { t, type Example } from './types.ts';

/** Two fictional incidents, minute by minute (KS-9). The build checks times, interfaces and reports. */
export const examples: Example[] = [
  {
    id: 'apis',
    title: t('Ataque com IA às APIs de mobile banking', 'AI-driven attack on the mobile banking APIs'),
    summary: t(
      'Um agente automático encontra uma falha numa rota e tenta transferências em muitas contas. A suspensão pára o canal, por isso contam dois prazos de reporte.',
      'An automated agent finds a flaw in a route and tries transfers on many accounts. The suspension stops the channel, so two reporting deadlines run.',
    ),
    clocks: [{ duty: 'incident-24h', start: 0, end: null }, { duty: 'payment-outage', start: 16, end: 240 }],
    steps: [
      { minute: 0, stage: 'detect', endpoints: ['EXT-003'], text: t('O agente do atacante começa a testar rotas da API. Ainda ninguém o detecta. A equipa só descobre esta hora mais tarde, nos registos, mas é a partir dela que conta o prazo de 24 horas.', "The attacker's agent starts testing API routes. Nobody sees it yet. The team only finds this time later, in the logs, but the 24-hour limit counts from it.") },
      { minute: 5, stage: 'detect', endpoints: ['EXT-003'], text: t('A gateway dá o alerta: milhares de pedidos por minuto, com um padrão automático. O analista de turno anota a hora e muda para o canal alternativo.', 'The gateway raises the alert: thousands of requests a minute, in an automated pattern. The on-duty analyst writes down the time and moves to the alternative channel.') },
      { minute: 7, stage: 'triage', endpoints: ['EXT-003', 'EXT-005', 'INT-008'], text: t('O analista abre o registo. Lê o nível N2, o grupo S2, as dependências e quem autoriza: ele próprio.', 'The analyst opens the register and reads level N2, group S2, the dependencies and who authorises: the analyst.') },
      { minute: 10, stage: 'triage', endpoints: ['EXT-003'], text: t('Há transferências anormais em várias contas. São dois sinais independentes: a confiança é alta. O analista copia os registos da gateway.', 'There are unusual transfers on several accounts. Two independent signals: confidence is high. The analyst copies the gateway logs.') },
      { minute: 13, stage: 'decide', endpoints: ['EXT-003'], text: t('Os pedidos usam muitas chaves, por isso o nível N1 não é suficiente. O analista decide o isolamento N2 e avisa o responsável de turno, sem esperar por resposta.', 'The requests use many keys, so level N1 is not enough. The analyst decides on the N2 isolation and tells the on-duty lead, without waiting for a reply.') },
      { minute: 16, stage: 'execute', endpoints: ['EXT-003'], text: t('A regra preparada recusa todas as rotas móveis. O canal fica indisponível: começa a contar o prazo da indisponibilidade de pagamentos. O responsável de turno avisa de imediato os Pagamentos, o CIO, o CISO, a Conformidade e o responsável de negócio.', 'The prepared rule refuses every mobile route. The channel is unavailable: the payment outage deadline starts to run. The on-duty lead tells payments, the CIO, the CISO, compliance and the business owner at once.') },
      { minute: 18, stage: 'execute', endpoints: ['EXT-003'], text: t('Todas as sessões móveis são terminadas e as chaves são revogadas. A aplicação mostra a mensagem aprovada.', 'All mobile sessions are ended and the keys are revoked. The app shows the approved message.') },
      { minute: 20, stage: 'verify', endpoints: ['EXT-003'], text: t('Um teste numa rede móvel externa confirma a recusa em todas as rotas. Isolamento confirmado.', 'A test on an outside mobile network confirms that every route refuses requests. Isolation confirmed.') },
      { minute: 23, stage: 'follow-up', endpoints: ['EXT-002', 'EXT-010'], text: t('A equipa verifica o internet banking e o USSD. Não há sinais do ataque: ficam abertos, com monitorização reforçada.', 'The team checks internet banking and USSD. No signs of the attack: they stay open, under heightened monitoring.') },
      { minute: 26, stage: 'follow-up', endpoints: [], text: t('A indisponibilidade chega aos 10 minutos e vai continuar. O relatório preliminar, iniciado no minuto da suspensão, está quase pronto.', 'The outage reaches 10 minutes and will continue. The preliminary report, started the minute the service was suspended, is almost ready.') },
      { minute: 29, stage: 'follow-up', endpoints: [], sends: [{ duty: 'payment-outage', minutes: 15 }], text: t('Segue o relatório preliminar de indisponibilidade para o Banco de Moçambique. Foi preparado pelos Pagamentos, e o responsável de turno envia-o com a autorização prévia do CIO.', 'The preliminary outage report goes to Banco de Moçambique. Payments prepared it, and the on-duty lead sends it with prior authorisation from the CIO.') },
      { minute: 35, stage: 'follow-up', endpoints: ['EXT-010', 'EXT-012'], text: t('Os clientes recebem uma mensagem curta: a aplicação está suspensa por precaução, e o USSD, os ATM e os balcões funcionam.', 'Clients get a short message: the app is suspended as a precaution, and USSD, ATMs and branches work.') },
      { minute: 70, stage: 'follow-up', endpoints: [], sends: [{ duty: 'payment-outage', minutes: 60 }], text: t('Segue o relatório intermédio de indisponibilidade, com a causa provável e a hora prevista de reposição.', 'The interim outage report goes out, with the likely cause and the expected time of restoration.') },
      { minute: 180, stage: 'follow-up', endpoints: ['EXT-003'], text: t('A falha está corrigida e testada. O responsável pelos canais digitais, que é o responsável de negócio, aceita o risco residual e autoriza a reposição, com o parecer do CSIRT.', 'The flaw is fixed and tested. The head of digital channels, who is the business owner, accepts the residual risk and authorises restoration, on the advice of the CSIRT.') },
      { minute: 210, stage: 'follow-up', endpoints: ['EXT-003'], text: t('O canal reabre para poucos clientes, com limites baixos. A regra de isolamento fica pronta para ser reactivada.', 'The channel reopens for a few clients, with low limits. The isolation rule is ready to be re-enabled.') },
      { minute: 240, stage: 'follow-up', endpoints: ['EXT-003'], text: t('Reabre para todos. A reconciliação dos pagamentos continua.', 'It reopens for everyone. Reconciling the payments continues.') },
      { minute: 600, stage: 'follow-up', endpoints: [], sends: [{ duty: 'incident-24h', minutes: 1440 }], text: t('Segue o relatório preliminar do incidente, muito antes do limite, revisto pela Conformidade e aprovado pelo CISO. A equipa notifica também o CSIRT sectorial e o Nacional.', 'The preliminary incident report goes out, well before the limit, reviewed by compliance and approved by the CISO. The team also notifies the sector and National CSIRTs.') },
    ],
  },
  {
    id: 'conta-privilegiada',
    title: t('Propagação a partir de uma conta privilegiada comprometida', 'Compromised privileged account spreading'),
    summary: t(
      'Uma conta de administração roubada passa de servidor em servidor. O isolamento é interno, mas um segredo renovado pára um canal durante alguns minutos.',
      'A stolen admin account moves from server to server. The isolation is internal, but one renewed secret stops a channel for a few minutes.',
    ),
    clocks: [{ duty: 'incident-24h', start: 0, end: null }, { duty: 'payment-outage', start: 16, end: 23 }],
    steps: [
      { minute: 0, stage: 'detect', endpoints: ['INT-011'], text: t('O atacante entra num servidor com uma conta de administração roubada, sem passar pelo PAM.', 'The attacker logs in to a server with a stolen admin account, bypassing the PAM.') },
      { minute: 3, stage: 'detect', endpoints: ['INT-010'], text: t('A ferramenta de protecção detecta o posto de origem a tentar entrar em muitos servidores e isola-o. É uma acção N1 automática, já testada.', 'The protection tool detects the source workstation trying to log in to many servers and isolates it. This is an automatic N1 action, already tested.') },
      { minute: 5, stage: 'detect', endpoints: ['INT-002'], text: t('Segundo alerta: a mesma conta está activa em seis servidores. O analista anota a hora e usa o canal alternativo.', 'Second alert: the same account is active on six servers. The analyst writes down the time and uses the alternative channel.') },
      { minute: 7, stage: 'triage', endpoints: ['INT-002', 'INT-003', 'INT-016'], text: t('O analista abre a ficha dos acessos privilegiados e lê no registo o que depende do directório.', 'The analyst opens the privileged access card and reads in the register what depends on the directory.') },
      { minute: 9, stage: 'triage', endpoints: ['INT-014', 'INT-007'], text: t('Primeiro, o grupo S0: o analista limita a consola de monitorização à equipa de resposta. O responsável de turno do CSIRT autoriza desligar da rede as cópias de segurança.', 'First, group S0: the analyst limits the monitoring console to the response team. The CSIRT on-duty lead authorises taking the backups off the network.') },
      { minute: 10, stage: 'triage', endpoints: ['INT-002'], text: t('A conta criou outra conta nova. A confiança é alta e o ataque está a propagar-se: a equipa passa directamente a S3.', 'The account created another new account. Confidence is high and the attack is spreading: the team goes straight to S3.') },
      { minute: 12, stage: 'decide', endpoints: ['INT-002', 'INT-003'], text: t('O analista decide os isolamentos N1. Liga ao responsável de turno, que confirma a palavra de código e autoriza o isolamento N3 do PAM. O responsável de turno avisa de imediato o CIO, o CISO e o administrador executivo de turno.', 'The analyst decides on the N1 isolations and calls the on-duty lead, who confirms the code word and authorises the N3 isolation of the PAM. The on-duty lead tells the CIO, the CISO and the on-duty executive at once.') },
      { minute: 14, stage: 'execute', endpoints: ['INT-002', 'INT-011'], text: t('As duas contas são desactivadas e os seis servidores isolados, sem os desligar.', 'Both accounts are disabled and the six servers isolated, without powering them off.') },
      { minute: 15, stage: 'execute', endpoints: ['INT-003', 'INT-006'], text: t('O PAM termina todas as sessões. As partilhas de ficheiros passam a só de leitura.', 'The PAM ends all sessions. The file shares become read-only.') },
      { minute: 16, stage: 'execute', endpoints: ['INT-016', 'INT-008', 'EXT-003'], text: t('O segredo de uma conta de serviço exposta é revogado. O efeito atinge a camada de integração, por isso a autorização é de duas pessoas, o responsável de turno do CSIRT e o administrador executivo de turno, e a execução cabe à equipa de identidades. Como esta camada usa o segredo, o mobile banking pára e começa a contar o prazo da indisponibilidade.', 'The secret of an exposed service account is revoked. The effect reaches the integration layer, so two people authorise it, the CSIRT on-duty lead and the on-duty executive, and the identity team carries it out. As this layer uses the secret, mobile banking stops and the outage deadline starts to run.') },
      { minute: 19, stage: 'verify', endpoints: ['INT-002', 'INT-003'], text: t('Os testes confirmam: as contas bloqueadas não conseguem entrar, o PAM recusa credenciais e não há contas novas.', 'The tests confirm it: the blocked accounts cannot log in, the PAM refuses credentials and there are no new accounts.') },
      { minute: 23, stage: 'follow-up', endpoints: ['INT-016', 'EXT-003'], text: t('O segredo novo está instalado e testado. O administrador executivo de turno autoriza a reposição, com um breve parecer escrito do CISO, e o canal volta a funcionar. Esteve parado 7 minutos, por isso não há reporte de indisponibilidade. A equipa guarda o registo das horas.', 'The new secret is in place and tested. The on-duty executive authorises the restoration, with a short written opinion from the CISO, and the channel is back. It was down for 7 minutes, so there is no outage report. The team keeps the record of the times.') },
      { minute: 60, stage: 'follow-up', endpoints: ['INT-011'], text: t('A equipa procura outras entradas ocultas e guarda a memória dos seis servidores.', 'The team looks for other hidden ways in and saves the memory of the six servers.') },
      { minute: 480, stage: 'follow-up', endpoints: [], sends: [{ duty: 'incident-24h', minutes: 1440 }], text: t('Segue o relatório preliminar do incidente para o Banco de Moçambique, revisto pela Conformidade e aprovado pelo CISO. A equipa notifica também o CSIRT sectorial e o Nacional.', 'The preliminary incident report goes to Banco de Moçambique, reviewed by compliance and approved by the CISO. The team also notifies the sector and National CSIRTs.') },
      { minute: 1500, stage: 'follow-up', endpoints: ['INT-002', 'INT-003', 'INT-011'], text: t('O CIO, como responsável de negócio destas interfaces, autoriza a reposição, com o parecer escrito do CISO. Segue-se a ordem do registo: directório, PAM e servidores reconstruídos. As cópias de segurança só voltam à rede depois de testadas.', 'The CIO, as business owner of these endpoints, authorises restoration, with a written opinion from the CISO. It follows the order in the register: directory, PAM and rebuilt servers. The backups return to the network only after being tested.') },
    ],
  },
];

/** The time left on each running reporting clock at a given step. Shared by the page and the build check. */
export interface ClockState {
  duty: string;
  report: number;
  /** Minute by which the report must be sent. */
  due: number;
  state: 'running' | 'sent' | 'stopped';
}
export function clocksAt(example: Example, index: number, reports: (duty: string) => { minutes: number }[]): ClockState[] {
  const step = example.steps[index];
  if (!step) return [];
  const sentBefore = example.steps.slice(0, index).flatMap((s) => s.sends ?? []);
  return example.clocks.flatMap(({ duty, start, end }) => {
    if (step.minute < start || (end !== null && step.minute > end)) return [];
    return reports(duty).flatMap(({ minutes }): ClockState[] => {
      const is = (x: { duty: string; minutes: number }) => x.duty === duty && x.minutes === minutes;
      if (sentBefore.some(is)) return [];
      const state = (step.sends ?? []).some(is) ? 'sent' : step.minute === end ? 'stopped' : 'running';
      return [{ duty, report: minutes, due: start + minutes, state }];
    });
  });
}
