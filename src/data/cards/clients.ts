import { t, type ShutdownCard } from '../types.ts';

/** Cards for client channels. */
export const clientCards: ShutdownCard[] = [
  {
    id: 'mobile-money',
    title: t('Suspender USSD e carteiras móveis', 'Suspend USSD and mobile money'),
    summary: t(
      'Interrompe o canal USSD ou a ligação às carteiras, sem alterar as contas. Suspenda só o que é alvo de abuso.',
      'Interrupts the USSD channel or the mobile money link without changing accounts. Suspend only what is being abused.',
    ),
    trigger: [
      t('Muitas transferências pequenas para as mesmas carteiras', 'Many small transfers to the same wallets'),
      t('Reclamações de clientes que perderam o número (troca de SIM)', 'Complaints from clients who lost their number (SIM swap)'),
      t('Tentativas de PIN em muitas contas', 'PIN attempts on many accounts'),
    ],
    steps: [
      t('Anote a hora e avise o responsável pelos pagamentos por canal alternativo.', 'Write down the time and warn the head of payments over an alternative channel.'),
      t('Suspenda os números e as carteiras de destino suspeitos.', 'Suspend the suspicious numbers and destination wallets.'),
      t('Se o abuso continuar no USSD, desactive o menu na gateway da Instituição.', "If abuse continues on USSD, disable the menu on the Institution's gateway."),
      t('Se o abuso for nas transferências, desactive a rota das carteiras.', 'If the abuse is in transfers, disable the mobile money route.'),
      t('Se a gateway falhar, peça ao operador a suspensão do código.', 'If the gateway fails, ask the operator to suspend the code.'),
      t('Marque o código em cada operador e tente uma transferência de teste.', 'Dial the code on each operator and try a test transfer.'),
      t('Peça ao operador a retenção do dinheiro que ainda não saiu das carteiras.', 'Ask the operator to hold money that has not yet left the wallets.'),
      t('Registe as horas e a lista de operações por reconciliar.', 'Record the times and the list of operations to reconcile.'),
    ],
    order: t(
      'O USSD depende do operador de telecomunicações. Suspenda primeiro na Instituição: é mais rápido e não depende de terceiros.',
      'USSD depends on the telecom operator. Suspend at the Institution first: it is faster and does not depend on third parties.',
    ),
    evidenceFirst: [
      t('Registos das sessões USSD e das transferências', 'USSD session and transfer logs'),
      t('Números, carteiras e valores suspeitos', 'Suspicious numbers, wallets and amounts'),
      t('Trocas de SIM recentes comunicadas pelo operador', 'Recent SIM swaps reported by the operator'),
    ],
    clientImpact: t('Quem não tem Internet pode perder o único canal remoto. Indique de imediato agentes, ATM e balcões.', 'People without Internet may lose their only remote channel. Point them to agents, ATMs and branches at once.'),
  },
  {
    id: 'atm',
    title: t('Suspender a rede de ATM', 'Suspend the ATM network'),
    summary: t(
      'Coloca as máquinas fora de serviço antes que o atacante retire dinheiro. Comece pela zona afectada.',
      'Takes the machines out of service before the attacker withdraws cash. Start with the affected area.',
    ),
    trigger: [
      t('Máquinas a entregar dinheiro sem transacção', 'Machines dispensing cash without a transaction'),
      t('Programas ou ligações desconhecidos numa máquina', 'Unknown programs or connections on a machine'),
      t('Muitos levantamentos no limite com cartões diferentes', 'Many withdrawals at the limit with different cards'),
    ],
    steps: [
      t('Anote a hora e identifique as máquinas ou a zona.', 'Write down the time and identify the machines or area.'),
      t('Coloque essas máquinas fora de serviço na consola de gestão.', 'Take those machines out of service on the management console.'),
      t('Se houver sinais noutra zona, coloque fora de serviço toda a rede de ATM.', 'If there are signs in another area, take the whole ATM network out of service.'),
      t('Se a consola estiver comprometida, bloqueie o segmento de rede dos ATM.', 'If the console is compromised, block the ATM network segment.'),
      t('Confirme o ecrã de uma máquina por zona e zero transacções.', 'Check the screen of one machine per area and confirm zero transactions.'),
      t('Peça à segurança física que guarde as máquinas afectadas, sem as desligar.', 'Ask physical security to guard the affected machines, without powering them off.'),
      t('Registe as horas e peça a contagem do numerário.', 'Record the times and ask for a cash count.'),
    ],
    order: t(
      'Se o problema vier da rede nacional ou dos cartões, use também essas fichas. Suspender os ATM não pára as compras.',
      'If the problem comes from the national network or from cards, use those isolation cards too. Suspending ATMs does not stop purchases.',
    ),
    evidenceFirst: [
      t('Registos das máquinas e da consola de gestão', 'Logs from the machines and the management console'),
      t('Imagens de vídeo do local', 'Video footage from the site'),
      t('Disco e memória da máquina afectada', 'Disk and memory of the affected machine'),
    ],
    clientImpact: t('Não podem fazer levantamentos nas máquinas suspensas. Podem usar POS, balcões e canais digitais.', 'They cannot withdraw cash at the suspended machines. They can use POS, branches and digital channels.'),
  },
  {
    id: 'cards',
    title: t('Suspender POS e cartões', 'Suspend POS and cards'),
    summary: t(
      'Contém a fraude com cartões no menor âmbito possível: primeiro cartões ou séries, depois terminais e, só no fim, a rede.',
      'Contains card fraud with the narrowest possible scope: first cards or ranges, then terminals, and the scheme only as a last step.',
    ),
    trigger: [
      t('Autorizações em série para valores pequenos ou países novos', 'Many authorisations in a row for small amounts or new countries'),
      t('Terminal ou comerciante com recusas anormais', 'Terminal or merchant with unusual refusals'),
      t('Lista de cartões da Instituição à venda', "List of the Institution's cards for sale"),
    ],
    steps: [
      t('Bloqueie os cartões ou as séries afectadas.', 'Block the affected cards or ranges.'),
      t('Se a fraude for à distância, recuse as compras sem cartão presente.', 'If the fraud is remote, refuse card-not-present purchases.'),
      t('Se a origem for um terminal, suspenda o terminal ou o comerciante.', 'If a terminal is the source, suspend it or the merchant.'),
      t('Se a fraude vier de fora, recuse as autorizações internacionais ou suspenda a ligação, depois de avisar a rede.', 'If the fraud comes from abroad, refuse international authorisations or suspend the link, after warning the scheme.'),
      t('Teste uma compra com um cartão bloqueado e outra num terminal suspenso.', 'Test a purchase with a blocked card and another on a suspended terminal.'),
      t('Registe as horas, os cartões e as autorizações por reconciliar.', 'Record the times, the cards and the authorisations to reconcile.'),
    ],
    order: t(
      'Suspender a rede internacional é o último passo. As compras já autorizadas são liquidadas mesmo depois da suspensão.',
      'Suspending the international scheme is the last step. Purchases already authorised are settled even after the suspension.',
    ),
    evidenceFirst: [
      t('Autorizações suspeitas, com hora, comerciante e resposta', 'Suspicious authorisations, with time, merchant and response'),
      t('Regras de fraude activas e quem as alterou', 'Active fraud rules and who changed them'),
      t('Registos dos terminais afectados', 'Logs from the affected terminals'),
    ],
    clientImpact: t('Só os titulares dos cartões bloqueados ficam sem poder pagar. Suspender terminais ou a rede atinge mais pessoas.', 'Only holders of blocked cards cannot pay. Suspending terminals or the scheme affects more people.'),
  },
  {
    id: 'contact-centre',
    title: t('Suspender operações no centro de contacto', 'Suspend contact centre operations'),
    summary: t(
      'Suspende as operações por voz e mantém a informação. Impede pedidos feitos com vozes falsas (deepfake).',
      'Suspends operations by voice and keeps information available. Stops requests made with fake voices (deepfake).',
    ),
    trigger: [
      t('Pedidos por voz que o cliente diz não ter feito', 'Voice requests the client denies making'),
      t('Várias chamadas com a mesma voz para contas diferentes', 'Several calls with the same voice for different accounts'),
      t('Consulta anormal de dados por um operador', 'Unusual data lookups by an agent'),
    ],
    steps: [
      t('Avise os supervisores: a partir de agora só se dá informação geral.', 'Tell the supervisors: from now on, give general information only.'),
      t('Na consola, suspenda as operações por voz e as do atendimento automático.', 'On the console, suspend transactions by voice and through automated answering.'),
      t('Bloqueie a conta do operador, se for a origem.', "Block the agent's account, if that is the source."),
      t('Se a consola falhar, encaminhe as chamadas para a mensagem gravada.', 'If the console fails, send calls to the recorded message.'),
      t('Ligue de fora e tente iniciar uma operação.', 'Call from outside and try to start an operation.'),
      t('Confirme as operações do dia com os clientes, pelo número já registado.', "Confirm the day's operations with clients, on the number already on file."),
      t('Registe as horas e as operações anuladas.', 'Record the times and the operations cancelled.'),
    ],
    order: t(
      'Mantenha as chamadas de informação: os clientes vão ligar mais durante o incidente. Prepare a mensagem antes da suspensão.',
      'Keep information calls open: clients will call more during the incident. Prepare the message before the suspension.',
    ),
    evidenceFirst: [
      t('Gravações das chamadas suspeitas', 'Recordings of the suspicious calls'),
      t('Números de origem e horas', 'Calling numbers and times'),
      t('Registo das consultas feitas pelo operador', 'Record of the lookups made by the agent'),
    ],
    clientImpact: t('Continuam a ser atendidos, mas não fazem operações por voz. As operações sensíveis passam para o balcão.', 'They are still answered, but cannot carry out operations by voice. Sensitive operations move to the branch.'),
  },
  {
    id: 'ai-assistants',
    title: t('Desligar o assistente de IA', 'Switch off the AI assistant'),
    summary: t(
      'Desliga o assistente que fala com os clientes e retira-lhe o acesso às APIs. Pode ser automático, porque tem alternativa.',
      'Switches off the assistant that talks to clients and removes its API access. It can be automatic, because there is an alternative.',
    ),
    trigger: [
      t('Assistente a revelar dados ou instruções internas', 'Assistant revealing data or internal instructions'),
      t('Pedidos escritos para contornar as suas regras', 'Requests written to get round its rules'),
      t('Assistente a chamar APIs que não costuma usar', 'Assistant calling APIs it does not normally use'),
    ],
    steps: [
      t('Desligue o assistente e mostre os contactos oficiais.', 'Switch off the assistant and show the official contacts.'),
      t('Revogue a chave que lhe dá acesso às APIs internas.', 'Revoke the key that gives it access to the internal APIs.'),
      t('Tente conversar e confirme que a chave já não funciona.', 'Try to chat and confirm that the key no longer works.'),
      t('Guarde as conversas antes que sejam apagadas pela regra de retenção.', 'Save the conversations before the retention rule deletes them.'),
      t('Veja que dados foram mostrados e a quem.', 'Find out what data was shown and to whom.'),
      t('Verifique se o mesmo modelo ou chave é usado noutro serviço.', 'Check whether the same model or key is used in another service.'),
      t('Registe as horas e avise o centro de contacto.', 'Record the times and tell the contact centre.'),
    ],
    order: t(
      'Desligue o assistente e revogue a chave. Só esconder a janela de conversa não basta: a chave continua a funcionar.',
      'Switch off the assistant and revoke the key. Hiding the chat window is not enough: the key keeps working.',
    ),
    evidenceFirst: [
      t('Conversas completas, com hora e sessão', 'Complete conversations, with time and session'),
      t('Instruções e configuração em uso', 'Instructions and configuration in use'),
      t('Pedidos feitos às APIs internas', 'Requests made to the internal APIs'),
    ],
    clientImpact: t('Baixo. Usam as perguntas frequentes ou o centro de contacto.', 'Low. They use the frequently asked questions or the contact centre.'),
  },
  {
    id: 'social',
    title: t('Recuperar mensagens e redes sociais', 'Recover messaging and social media'),
    summary: t(
      'Retira o atacante das contas oficiais e evita que engane clientes em nome da Instituição.',
      "Removes the attacker from the official accounts and stops them deceiving clients in the Institution's name.",
    ),
    trigger: [
      t('Publicação ou mensagem que a equipa não escreveu', 'Post or message the team did not write'),
      t('Aviso de entrada num dispositivo desconhecido', 'Notice of a login on an unknown device'),
      t('Contacto de recuperação alterado', 'Recovery contact changed'),
    ],
    steps: [
      t('Guarde uma imagem das publicações e mensagens falsas.', 'Save an image of the fake posts and messages.'),
      t('Termine todas as sessões nas definições de segurança.', 'End all sessions in the security settings.'),
      t('Mude a palavra-passe e o contacto de recuperação, num posto limpo.', 'Change the password and recovery contact, on a clean workstation.'),
      t('Retire as aplicações e os administradores desconhecidos.', 'Remove unknown applications and administrators.'),
      t('Se perdeu o acesso, peça à plataforma a suspensão da conta.', 'If you have lost access, ask the platform to suspend the account.'),
      t('Confirme que só resta a sessão do responsável.', "Confirm that only the responsible person's session remains."),
      t('Publique no sítio institucional que a conta não é de confiança, por enquanto.', 'Post on the institutional website that the account is not to be trusted for now.'),
      t('Apague as publicações falsas e registe as horas.', 'Delete the fake posts and record the times.'),
    ],
    order: t(
      'Garanta primeiro a caixa de correio de recuperação. Se o atacante a controla, volta a entrar. O aviso no sítio depende de o sítio estar limpo.',
      'Secure the recovery mailbox first. If the attacker controls it, they get back in. The website notice depends on the site being clean.',
    ),
    evidenceFirst: [
      t('Imagens das publicações, com data e endereço', 'Images of the posts, with date and address'),
      t('Lista de sessões e dispositivos', 'List of sessions and devices'),
      t('Mensagens enviadas a clientes', 'Messages sent to clients'),
    ],
    clientImpact: t('Podem ter recebido mensagens falsas. Informe-os do canal a usar e de que a Instituição nunca pede o PIN.', 'They may have received fake messages. Tell them which channel to use and that the Institution never asks for the PIN.'),
  },
];
