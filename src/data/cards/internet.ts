import { t, type ShutdownCard } from '../types.ts';

/** Cards for Internet-facing groups. */
export const internetCards: ShutdownCard[] = [
  {
    id: 'websites',
    title: t('Suspender o sítio institucional', 'Suspend the institutional website'),
    summary: t(
      'Substitui o sítio por uma página estática limpa. Os visitantes continuam a ver os contactos oficiais.',
      'Replaces the site with a clean static page. Visitors still see the official contacts.',
    ),
    trigger: [
      t('Conteúdo, links ou formulários alterados sem pedido aprovado', 'Content, links or forms changed without an approved request'),
      t('Sítio a distribuir ficheiros ou a encaminhar para páginas falsas', 'Site serving files or sending visitors to fake pages'),
      t('Falha explorada no servidor ou no gestor de conteúdos', 'Flaw exploited on the server or in the content manager'),
    ],
    steps: [
      t('Anote a hora e guarde uma imagem da página alterada.', 'Write down the time and save an image of the altered page.'),
      t('Active a página estática de indisponibilidade na rede de distribuição.', 'Switch the delivery network to the static outage page.'),
      t('Se a rede de distribuição também estiver afectada, mude o DNS para o servidor de reserva.', 'If the delivery network is affected too, point DNS to the standby server.'),
      t('Bloqueie as contas que publicam no sítio e termine as suas sessões.', 'Block the accounts that publish to the site and end their sessions.'),
      t('Isole o servidor de origem, sem o desligar.', 'Isolate the origin server, without powering it off.'),
      t('Abra o sítio a partir de uma rede externa e confirme que só aparece a página estática.', 'Open the site from an outside network and confirm that only the static page appears.'),
      t('Verifique se o internet banking usa ficheiros deste sítio.', 'Check whether internet banking uses files from this site.'),
      t('Registe a hora da suspensão e avise a equipa de comunicação.', 'Record the time of the suspension and tell the communication team.'),
    ],
    order: t(
      'Confirme primeiro que o DNS não foi alterado. Se foi, comece pela ficha de DNS: mudar o sítio não resolve.',
      'First confirm that DNS has not been changed. If it has, start with the DNS card: changing the site will not help.',
    ),
    evidenceFirst: [
      t('Cópia das páginas e dos ficheiros alterados', 'Copy of the altered pages and files'),
      t('Registos do servidor e da rede de distribuição', 'Server and delivery network logs'),
      t('Histórico de publicações e de sessões do gestor de conteúdos', 'Publishing and session history of the content manager'),
    ],
    clientImpact: t('Deixam de ver a informação habitual. As contas e os pagamentos não são afectados pela suspensão.', 'They no longer see the usual information. Accounts and payments are not affected by the suspension.'),
  },
  {
    id: 'internet-banking',
    title: t('Suspender o internet banking', 'Suspend internet banking'),
    summary: t(
      'Fecha o portal e termina as sessões, sem parar os ATM nem os balcões. A página de indisponibilidade já está preparada.',
      'Closes the portal and ends its sessions without stopping ATMs or branches. The outage page is ready in advance.',
    ),
    trigger: [
      t('Entradas em muitas contas a partir dos mesmos dispositivos ou redes', 'Logins to many accounts from the same devices or networks'),
      t('Transferências que os clientes não reconhecem', 'Transfers that clients do not recognise'),
      t('Exploração confirmada de uma falha no portal', 'Confirmed exploitation of a flaw in the portal'),
    ],
    steps: [
      t('Anote a hora de início e avise o responsável pelos canais digitais por canal alternativo.', 'Write down the start time and warn the head of digital channels over an alternative channel.'),
      t('Se só algumas contas estiverem afectadas, bloqueie-as, termine as suas sessões e siga para o passo 6.', 'If only some accounts are affected, block them, end their sessions and go to step 6.'),
      t('Desactive o serviço no balanceador e mostre a página de indisponibilidade aprovada, sem links.', 'Disable the service on the load balancer and show the approved outage page, with no links.'),
      t('Termine todas as sessões activas.', 'End all active sessions.'),
      t('Se o balanceador falhar, bloqueie o endereço público na firewall.', 'If the load balancer fails, block the public address on the firewall.'),
      t('Tente entrar a partir de uma rede móvel e confirme a recusa.', 'Try to log in from a mobile network and confirm the refusal.'),
      t('Verifique de imediato as APIs móveis: o atacante pode mudar de canal.', 'Check the mobile APIs at once: the attacker may switch channel.'),
      t('Registe a hora da suspensão e entregue a lista de ordens por reconciliar.', 'Record the time of the suspension and hand over the list of orders to reconcile.'),
    ],
    order: t(
      'Suspenda o portal antes de isolar a camada de integração. Assim, param só os pedidos do portal, e não os dos outros canais.',
      'Suspend the portal before isolating the integration layer. That stops only requests from the portal, not those from other channels.',
    ),
    evidenceFirst: [
      t('Registos do portal e do balanceador da última hora', 'Portal and load balancer logs for the last hour'),
      t('Lista de sessões activas, com dispositivo e origem', 'List of active sessions, with device and origin'),
      t('Ordens feitas pelas contas suspeitas', 'Orders made by the suspicious accounts'),
    ],
    clientImpact: t('Não conseguem entrar no portal. Podem usar balcões, ATM e centro de contacto, se não estiverem afectados.', 'They cannot log in to the portal. They can use branches, ATMs and the contact centre, if not affected.'),
  },
  {
    id: 'public-apis',
    title: t('Suspender APIs públicas e fintechs', 'Suspend public APIs and fintechs'),
    summary: t(
      'Bloqueia o consumidor ou o parceiro afectado e mantém os restantes a funcionar. Só feche todas as rotas se não souber quem é.',
      'Blocks the affected consumer or partner and leaves the rest working. Close every route only if you do not know who it is.',
    ),
    trigger: [
      t('Chave usada a partir de um local novo ou com volume anormal', 'Key used from a new location or at unusual volume'),
      t('Parceiro comunica que foi comprometido', 'Partner reports that it has been compromised'),
      t('Pedidos que tentam ler contas de outros clientes', "Requests that try to read other clients' accounts"),
    ],
    steps: [
      t('Identifique na gateway a chave ou o certificado que faz os pedidos.', 'Identify on the gateway the key or certificate making the requests.'),
      t('Revogue essa chave. Se for de um parceiro, revogue também o certificado.', 'Revoke that key. If it belongs to a partner, revoke the certificate too.'),
      t('Se o abuso continuar com outras chaves, recuse todas as rotas públicas ou de parceiros.', 'If the abuse continues with other keys, refuse all public or partner routes.'),
      t('Repita um pedido com a chave revogada e confirme a recusa.', 'Repeat a request with the revoked key and confirm the refusal.'),
      t('Ligue ao parceiro para o contacto já registado, nunca para um número recebido na mensagem.', 'Call the partner on the contact already on file, never on a number received in the message.'),
      t('Peça a lista de pagamentos iniciados e não confirmados.', 'Ask for the list of payments started but not confirmed.'),
      t('Registe a hora, a chave revogada e quem foi avisado.', 'Record the time, the revoked key and who was told.'),
    ],
    order: t(
      'A ligação dos parceiros depende das APIs públicas: fechar todas as rotas públicas pára também os parceiros.',
      'Partner connections depend on the public APIs: closing all public routes also stops the partners.',
    ),
    evidenceFirst: [
      t('Pedidos feitos com a chave, com hora, origem e resposta', 'Requests made with the key, with time, origin and response'),
      t('Permissões que a chave tinha', 'Permissions the key had'),
      t('Pagamentos iniciados pelo parceiro nas últimas 24 horas', 'Payments started by the partner in the last 24 hours'),
    ],
    clientImpact: t('Param só os serviços do parceiro suspenso. Os canais directos da Instituição continuam.', "Only the services of the suspended partner stop. The Institution's direct channels continue."),
  },
  {
    id: 'dns',
    title: t('Proteger o DNS e bloquear a gestão', 'Protect the DNS and block its management'),
    summary: t(
      'Impede que o atacante mude os endereços da Instituição. O DNS continua a responder: bloqueia-se a gestão, não o serviço.',
      "Stops the attacker changing the Institution's addresses. DNS keeps answering: its management is blocked, not the service.",
    ),
    trigger: [
      t('Registo de DNS alterado sem pedido aprovado', 'DNS record changed without an approved request'),
      t('Entrada desconhecida no portal do fornecedor de DNS', "Unknown login to the DNS vendor's portal"),
      t('Clientes levados para páginas falsas com o endereço certo', 'Clients taken to fake pages at the right address'),
    ],
    steps: [
      t('Guarde uma cópia da zona tal como está agora.', 'Save a copy of the zone as it is now.'),
      t('Bloqueie as alterações à zona no portal do fornecedor.', "Block changes to the zone in the vendor's portal."),
      t('Se perdeu o acesso ao portal, peça o bloqueio pelo contacto de emergência do fornecedor.', "If you have lost access to the portal, ask for the block through the vendor's emergency contact."),
      t('Termine as sessões e bloqueie as contas de gestão, excepto a de emergência.', 'End the sessions and block the management accounts, except the break-glass one.'),
      t('Compare a zona com a cópia aprovada e reponha os registos alterados.', 'Compare the zone with the approved copy and restore the changed records.'),
      t('Confirme as respostas a partir de duas redes externas diferentes.', 'Confirm the answers from two different outside networks.'),
      t('Procure certificados emitidos durante a alteração e peça a sua revogação.', 'Look for certificates issued during the change and ask for them to be revoked.'),
      t('Registe as horas e os registos que foram alterados.', 'Record the times and the records that were changed.'),
    ],
    order: t(
      'Faça isto antes de suspender portais ou correio: ambos dependem do DNS. Nunca apague a zona, porque pára todos os canais digitais.',
      'Do this before suspending portals or email: both depend on DNS. Never delete the zone, because that stops every digital channel.',
    ),
    evidenceFirst: [
      t('Cópia da zona e histórico de alterações', 'Copy of the zone and change history'),
      t('Registos de entrada no portal do fornecedor', "Login records from the vendor's portal"),
      t('Mensagens recebidas do fornecedor', 'Messages received from the vendor'),
    ],
    clientImpact: t('Nenhum pelo bloqueio. Se houve desvio, alguns clientes ainda vêem o endereço falso até a resposta antiga expirar.', 'None from the block. If traffic was diverted, some clients still see the fake address until the old answer expires.'),
  },
  {
    id: 'email',
    title: t('Suspender o correio electrónico externo', 'Suspend external email'),
    summary: t(
      'Retém o correio que vem de fora para conter phishing em curso. As mensagens ficam guardadas, não se perdem.',
      'Holds mail from outside to contain phishing in progress. Messages are kept, not lost.',
    ),
    trigger: [
      t('Vários colaboradores abriram a mesma mensagem maliciosa', 'Several staff opened the same malicious message'),
      t('Conta interna a enviar phishing a colegas ou clientes', 'Internal account sending phishing to colleagues or clients'),
      t('Regras de reencaminhamento criadas sem pedido', 'Forwarding rules created without a request'),
    ],
    steps: [
      t('Passe a equipa de resposta para o canal alternativo.', 'Move the response team to the alternative channel.'),
      t('Se só houver uma conta afectada, bloqueie-a, termine as sessões e siga para o passo 4.', 'If only one account is affected, block it, end its sessions and go to step 4.'),
      t('Retenha em quarentena todo o correio externo.', 'Hold all external email in quarantine.'),
      t('Procure e retire a mensagem maliciosa de todas as caixas.', 'Search for the malicious message and remove it from every mailbox.'),
      t('Apague as regras de reencaminhamento criadas pelo atacante.', 'Delete the forwarding rules created by the attacker.'),
      t('Se a quarentena falhar, feche o conector de entrada.', 'If quarantine fails, close the inbound connector.'),
      t('Envie uma mensagem de teste de fora e confirme que ficou retida.', 'Send a test message from outside and confirm that it is held.'),
      t('Avise os colaboradores por outro meio e registe as horas.', 'Tell staff by other means and record the times.'),
    ],
    order: t(
      'Bloqueie primeiro as contas afectadas. Suspender o correio também atrasa avisos de fornecedores e de autoridades: indique-lhes outro contacto.',
      'Block the affected accounts first. Suspending email also delays notices from vendors and authorities: give them another contact.',
    ),
    evidenceFirst: [
      t('Mensagem original completa, com cabeçalhos', 'Complete original message, with headers'),
      t('Lista de quem a recebeu, abriu ou respondeu', 'List of who received, opened or answered it'),
      t('Regras e sessões das caixas afectadas', 'Rules and sessions of the affected mailboxes'),
    ],
    clientImpact: t('As respostas por correio atrasam-se. Os canais de pagamento não são afectados pela suspensão.', 'Email replies are delayed. Payment channels are not affected by the suspension.'),
  },
  {
    id: 'remote-access',
    title: t('Bloquear o acesso remoto e os fornecedores', 'Block remote access and vendors'),
    summary: t(
      'Fecha as portas por onde se entra de fora na rede interna. Comece pelos fornecedores, se forem a origem.',
      'Closes the ways into the internal network from outside. Start with vendors if they are the source.',
    ),
    trigger: [
      t('Ligação remota a partir de um local impossível ou de um dispositivo desconhecido', 'Remote connection from an impossible location or an unknown device'),
      t('Falha crítica explorada no equipamento de VPN', 'Critical flaw exploited on the VPN device'),
      t('Fornecedor comunica que foi comprometido', 'Vendor reports that it has been compromised'),
    ],
    steps: [
      t('Confirme que o acesso de emergência da equipa de resposta não usa esta VPN.', "Confirm that the response team's emergency access does not use this VPN."),
      t('Desactive todas as contas de fornecedores e termine as suas sessões no PAM.', 'Disable all vendor accounts and end their sessions in the PAM.'),
      t('Se a origem for só um fornecedor, siga para o passo 6.', 'If a single vendor is the source, go to step 6.'),
      t('Feche todas as sessões de VPN e desactive o serviço.', 'Close all VPN sessions and disable the service.'),
      t('Se a consola não responder, bloqueie o endereço público da VPN na firewall.', "If the console does not respond, block the VPN's public address on the firewall."),
      t('Tente aceder à VPN a partir de fora e confirme zero sessões.', 'Try to connect to the VPN from outside and confirm zero sessions.'),
      t('Procure nos servidores as contas que entraram por esta via.', 'Search the servers for the accounts that came in this way.'),
      t('Registe as horas e avise fornecedores e colaboradores por telefone.', 'Record the times and tell vendors and staff by phone.'),
    ],
    order: t(
      'Garanta primeiro uma entrada de emergência separada, ou a equipa também fica sem acesso. O acesso de fornecedores depende da VPN e do PAM.',
      'Secure separate emergency access first, or the team is locked out too. Vendor access depends on the VPN and the PAM.',
    ),
    evidenceFirst: [
      t('Lista de sessões abertas, com conta, origem e hora', 'List of open sessions, with account, origin and time'),
      t('Registos e configuração do equipamento de VPN', 'Logs and configuration of the VPN device'),
      t('Gravações das sessões de fornecedores', 'Recordings of vendor sessions'),
    ],
    clientImpact: t('Nenhum directo. Uma avaria pode demorar mais a resolver sem apoio remoto.', 'No direct impact. A fault may take longer to fix without remote support.'),
  },
  {
    id: 'cloud-saas',
    title: t('Bloquear a gestão da nuvem e o SaaS', 'Block cloud management and SaaS'),
    summary: t(
      'Retira ao atacante o controlo da nuvem sem parar os serviços que lá correm. As aplicações SaaS são suspensas uma a uma.',
      'Takes control of the cloud away from the attacker without stopping the services that run there. SaaS applications are suspended one by one.',
    ),
    trigger: [
      t('Administrador da nuvem a entrar de um local novo', 'Cloud administrator logging in from a new location'),
      t('Chaves, contas ou recursos criados sem pedido', 'Keys, accounts or resources created without a request'),
      t('Descarga anormal de dados numa aplicação SaaS', 'Unusual data download in a SaaS application'),
    ],
    steps: [
      t('Entre com a conta de emergência guardada fora da rede.', 'Log in with the break-glass account kept off the network.'),
      t('Termine as sessões e revogue as chaves de todos os outros administradores.', 'End the sessions and revoke the keys of all other administrators.'),
      t('Restrinja a gestão ao endereço da rede de resposta.', "Restrict management to the response network's address."),
      t('Apague as chaves e contas que o atacante criou, depois de as registar.', 'Delete the keys and accounts the attacker created, after recording them.'),
      t('Se uma aplicação SaaS estiver afectada, desactive-a no início de sessão único e revogue as chaves de integração.', 'If a SaaS application is affected, disable it in single sign-on and revoke its integration keys.'),
      t('Confirme que só a conta de emergência consegue entrar.', 'Confirm that only the break-glass account can log in.'),
      t('Peça ao fornecedor os registos e a suspensão, se for preciso.', 'Ask the vendor for logs, and for suspension if needed.'),
      t('Registe as horas e o que foi revogado.', 'Record the times and what was revoked.'),
    ],
    order: t(
      'Teste a conta de emergência antes de revogar as outras. Não apague máquinas nem discos: são prova e podem suportar canais activos.',
      'Test the break-glass account before revoking the others. Do not delete machines or disks: they are evidence and may support live channels.',
    ),
    evidenceFirst: [
      t('Registos de actividade da nuvem dos últimos 30 dias', 'Cloud activity logs for the last 30 days'),
      t('Lista de chaves, contas e permissões', 'List of keys, accounts and permissions'),
      t('Cópia instantânea dos discos afectados', 'Snapshot of the affected disks'),
    ],
    clientImpact: t('Nenhum, se for bloqueada só a gestão. Desactivar uma aplicação SaaS pode atrasar o atendimento.', 'None if only management is blocked. Disabling a SaaS application may slow down client service.'),
  },
];
