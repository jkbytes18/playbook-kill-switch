import { t, type ShutdownCard } from '../types.ts';

/** Cards for partner connections. */
export const partnerCards: ShutdownCard[] = [
  {
    id: 'interbank',
    title: t('Suspender pagamentos interbancários', 'Suspend interbank payments'),
    summary: t(
      'Retém ordens de saída antes de se tornarem definitivas. Avise o operador: a suspensão também o afecta.',
      'Holds outgoing orders before they become final. Warn the operator: the suspension affects them too.',
    ),
    trigger: [
      t('Ordens de saída sem pedido de origem correspondente', 'Outgoing orders with no matching original request'),
      t('Volume ou destino anormal nos pagamentos instantâneos', 'Unusual volume or destination in instant payments'),
      t('O operador comunica um ataque do seu lado', 'The operator reports an attack on its side'),
    ],
    steps: [
      t('Anote a hora e ligue ao operador pelo contacto já registado.', 'Write down the time and call the operator on the contact already on file.'),
      t('Recuse novas ordens de saída na gateway de pagamentos.', 'Refuse new outgoing orders on the payment gateway.'),
      t('Retenha o envio de ordens de liquidação.', 'Hold the sending of settlement orders.'),
      t('Se as ordens falsas continuarem, suspenda a sessão com a rede nacional.', 'If false orders continue, suspend the session with the national network.'),
      t('Se a sessão não terminar, feche a rota da ligação dedicada na firewall.', 'If the session does not end, close the route of the dedicated link on the firewall.'),
      t('Confirme com o operador que não chegam mensagens nem ordens novas.', 'Confirm with the operator that no new messages or orders arrive.'),
      t('Peça a devolução das ordens fraudulentas já aceites.', 'Ask for fraudulent orders already accepted to be returned.'),
      t('Registe as horas e comece a reconciliação com o operador.', 'Record the times and start reconciling with the operator.'),
    ],
    order: t(
      'Suspenda primeiro a saída e mantenha a entrada, se for segura. Suspender a rede nacional pára também os ATM e os POS que dela dependem.',
      'Suspend outgoing orders first and keep incoming ones, if it is safe. Suspending the national network also stops the ATMs and POS that depend on it.',
    ),
    evidenceFirst: [
      t('Ordens enviadas e recebidas desde o início', 'Orders sent and received since the start'),
      t('Contas que criaram e aprovaram as ordens', 'Accounts that created and approved the orders'),
      t('Registos da gateway de pagamentos', 'Payment gateway logs'),
    ],
    clientImpact: t('As transferências para outras instituições param. As operações dentro da Instituição continuam.', 'Transfers to other institutions stop. Operations inside the Institution continue.'),
  },
  {
    id: 'swift',
    title: t('Isolar a zona SWIFT', 'Isolate the SWIFT zone'),
    summary: t(
      'Pára o envio de mensagens de pagamento e isola a zona segura. Peça de imediato o cancelamento do que já saiu.',
      'Stops payment messages being sent and isolates the secure zone. Ask at once for anything already sent to be cancelled.',
    ),
    trigger: [
      t('Mensagem enviada sem ordem correspondente no core banking', 'Message sent with no matching order in core banking'),
      t('Operador activo fora do horário ou num posto diferente', 'Operator active outside hours or on another workstation'),
      t('Confirmações apagadas, alteradas ou em falta', 'Confirmations deleted, altered or missing'),
    ],
    steps: [
      t('Pare a interface de mensagens na consola local da zona segura.', 'Stop the messaging interface on the local console in the secure zone.'),
      t('Feche as sessões de todos os operadores.', 'Close the sessions of all operators.'),
      t('Se não conseguir parar a interface, isole a zona segura na firewall.', 'If you cannot stop the interface, isolate the secure zone on the firewall.'),
      t('Compare as mensagens enviadas com as ordens reais, uma a uma.', 'Compare the messages sent with the real orders, one by one.'),
      t('Peça o cancelamento das mensagens falsas e ligue aos correspondentes pelo contacto já registado.', 'Ask for the false messages to be cancelled and call the correspondents on the contact already on file.'),
      t('Confirme zero sessões e zero mensagens novas.', 'Confirm zero sessions and zero new messages.'),
      t('Avise o apoio da rede de mensagens e registe as horas.', "Tell the messaging network's support and record the times."),
    ],
    order: t(
      'Não reinicie nem reinstale: os programas do atacante podem apagar provas. A lista de ordens reais vem do core banking: confirme que está íntegro.',
      "Do not restart or reinstall: the attacker's programs may wipe evidence. The list of real orders comes from core banking: confirm that it is intact.",
    ),
    evidenceFirst: [
      t('Memória e disco dos postos da zona segura', 'Memory and disk of the workstations in the secure zone'),
      t('Mensagens enviadas, recebidas e apagadas', 'Messages sent, received and deleted'),
      t('Registos de entrada dos operadores', 'Operator login records'),
    ],
    clientImpact: t('Os pagamentos ao estrangeiro atrasam-se. Os pagamentos nacionais não são afectados por este isolamento.', 'Payments abroad are delayed. Domestic payments are not affected by this isolation.'),
  },
  {
    id: 'telecoms',
    title: t('Interromper a ligação a um operador de telecomunicações', 'Disconnect a telecom operator'),
    summary: t(
      'Fecha a rota de SMS e USSD de um operador comprometido ou usado de forma abusiva. Os códigos por SMS deixam de chegar.',
      'Closes the SMS and USSD route of a compromised or abused operator. SMS codes stop arriving.',
    ),
    trigger: [
      t('SMS falsos enviados com o nome da Instituição', "Fake SMS sent under the Institution's name"),
      t('Códigos por SMS usados por quem não os pediu', 'SMS codes used by someone who did not request them'),
      t('O operador comunica um incidente', 'The operator reports an incident'),
    ],
    steps: [
      t('Identifique o operador e a rota afectada.', 'Identify the operator and the affected route.'),
      t('Passe os códigos para a aplicação ou para outro operador.', 'Move the codes to the app or to another operator.'),
      t('Desactive a rota do operador na gateway.', "Disable the operator's route on the gateway."),
      t('Peça ao operador o bloqueio do remetente falso.', 'Ask the operator to block the fake sender.'),
      t('Envie um SMS de teste e confirme que não chega.', 'Send a test SMS and confirm that it does not arrive.'),
      t('Reveja as operações confirmadas com códigos desse operador.', "Review operations confirmed with that operator's codes."),
      t('Registe as horas e avise o centro de contacto.', 'Record the times and tell the contact centre.'),
    ],
    order: t(
      'Passe os códigos para outro canal antes de interromper a rota, ou os clientes ficam sem poder confirmar operações. O USSD e o centro de contacto dependem deste operador.',
      'Move the codes to another channel before interrupting the route, or clients cannot confirm operations. USSD and the contact centre depend on this operator.',
    ),
    evidenceFirst: [
      t('Exemplos dos SMS falsos, com hora e remetente', 'Samples of the fake SMS, with time and sender'),
      t('Registos de envio da gateway', 'Gateway sending logs'),
      t('Operações confirmadas com códigos suspeitos', 'Operations confirmed with suspicious codes'),
    ],
    clientImpact: t('Os clientes desse operador podem ficar sem USSD e sem códigos. Os outros continuam.', 'Clients of that operator may lose USSD and codes. The others continue.'),
  },
  {
    id: 'group-links',
    title: t('Interromper ligações a empresas do grupo', 'Disconnect group companies'),
    summary: t(
      'Separa a Instituição de uma empresa ligada que foi comprometida, ou protege essa empresa de um ataque na Instituição.',
      'Separates the Institution from a connected company that was compromised, or protects that company from an attack on the Institution.',
    ),
    trigger: [
      t('Empresa ligada comunica um ataque', 'Connected company reports an attack'),
      t('Contas da outra empresa a entrar em servidores internos', "The other company's accounts logging in to internal servers"),
      t('Transferência de dados anormal pela ligação', 'Unusual data transfer over the connection'),
    ],
    steps: [
      t('Ligue ao CSIRT da outra empresa por canal alternativo.', "Call the other company's CSIRT over an alternative channel."),
      t('Veja no registo que serviços partilhados usam a ligação.', 'See in the register which shared services use the connection.'),
      t('Feche a rota da ligação na firewall.', 'Close the connection route on the firewall.'),
      t('Desactive a confiança entre directórios, se existir.', 'Disable the trust between directories, if there is one.'),
      t('Teste a ligação nos dois sentidos e confirme que falha.', 'Test the connection in both directions and confirm that it fails.'),
      t('Bloqueie as contas da outra empresa que tenham acesso interno.', "Block the other company's accounts that have internal access."),
      t('Marque o próximo contacto e registe as horas.', 'Agree when you will speak again and record the times.'),
    ],
    order: t(
      'Avise antes de interromper a ligação, mas não espere por resposta. Passe os serviços partilhados para modo local, se houver tempo.',
      'Warn the company before disconnecting, but do not wait for a reply. Move shared services to local mode if there is time.',
    ),
    evidenceFirst: [
      t('Registos de tráfego da ligação', 'Traffic logs for the connection'),
      t('Contas da outra empresa e onde entraram', "The other company's accounts and where they logged in"),
      t('Indicadores partilhados pela outra equipa', 'Indicators shared by the other team'),
    ],
    clientImpact: t('Normalmente nenhum. Serviços partilhados podem ficar mais lentos ou parar.', 'Usually none. Shared services may slow down or stop.'),
  },
];
