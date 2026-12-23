import { t, type ShutdownCard } from './types.ts';

/** Shutdown cards (KS-3). Everything else on a card comes from the linked endpoints. */
export const cards: ShutdownCard[] = [
  {
    id: 'mobile-apis',
    title: t('Cortar as APIs de mobile banking', 'Cut the mobile banking APIs'),
    summary: t(
      'Trava o abuso das APIs móveis sem parar os outros canais. O corte é feito na gateway, com uma regra já preparada.',
      'Stops abuse of the mobile APIs without stopping the other channels. The cut is made on the gateway, with a rule prepared in advance.',
    ),
    trigger: [
      t('Pedidos automáticos a testar rotas, contas ou limites em grande volume', 'Automated requests testing routes, accounts or limits in high volume'),
      t('Transferências anormais em várias contas ao mesmo tempo', 'Unusual transfers in several accounts at the same time'),
      t('Exploração confirmada de uma falha na API', 'Confirmed exploitation of an API flaw'),
    ],
    steps: [
      t('Anote a hora de início e avise o responsável dos canais digitais por canal alternativo.', 'Write down the start time and warn the head of digital channels over an alternative channel.'),
      t('Se só uma rota ou chave estiver a ser abusada, corte apenas essa e siga para o passo 5.', 'If only one route or key is being abused, cut only that one and go to step 5.'),
      t('Active na gateway a regra preparada que recusa todas as rotas móveis.', 'Turn on the pre-staged gateway rule that refuses all mobile routes.'),
      t('Revogue todas as sessões e chaves móveis activas.', 'Revoke all active mobile sessions and keys.'),
      t('Confirme o corte a partir de uma rede móvel externa.', 'Confirm the cut from an outside mobile network.'),
      t('Se a regra falhar, bloqueie na firewall o endereço público da gateway móvel.', "If the rule fails, block the mobile gateway's public address on the firewall."),
      t('Mostre na aplicação a mensagem de indisponibilidade aprovada, sem ligações.', 'Show the approved outage message in the app, with no links.'),
      t('Registe a hora do corte e entregue a lista de pagamentos por reconciliar.', 'Record the time of the cut and hand over the list of payments to reconcile.'),
    ],
    order: t(
      'Corte antes da camada de integração. O internet banking usa outra rota: verifique-o logo a seguir, porque o atacante pode mudar de canal.',
      'Cut before the integration layer. Internet banking uses another route: check it straight afterwards, because the attacker may switch channel.',
    ),
    evidenceFirst: [
      t('Registos da gateway da última hora', 'Gateway logs for the last hour'),
      t('Lista de sessões e chaves activas', 'List of active sessions and keys'),
      t('Pedidos suspeitos completos, com hora e origem', 'Complete suspicious requests, with time and origin'),
    ],
    clientImpact: t('A aplicação móvel deixa de funcionar. O dinheiro e os outros canais não são afectados pelo corte.', 'The mobile app stops working. Money and the other channels are not affected by the cut.'),
  },
  {
    id: 'identity',
    title: t('Cortar contas privilegiadas e o directório', 'Cut privileged accounts and the directory'),
    summary: t(
      'Tira ao atacante as contas que lhe permitem alastrar. Comece pela conta comprometida e só alargue o corte se for preciso.',
      'Takes away the accounts that let the attacker spread. Start with the compromised account and widen the cut only if needed.',
    ),
    trigger: [
      t('Conta de administração usada fora do horário, do local ou do PAM', 'Admin account used outside its hours, location or the PAM'),
      t('Criação de contas ou permissões sem pedido aprovado', 'Accounts or permissions created without an approved request'),
      t('Mesma conta activa em muitos servidores em poucos minutos', 'Same account active on many servers within a few minutes'),
    ],
    steps: [
      t('Entre com a conta de emergência, num posto limpo.', 'Log in with the break-glass account, on a clean workstation.'),
      t('Desactive a conta comprometida e revogue todas as suas sessões.', 'Disable the compromised account and revoke all its sessions.'),
      t('Renove os segredos das contas de serviço que essa conta podia ler.', 'Renew the secrets of the service accounts that account could read.'),
      t('Se houver outra conta afectada, termine todas as sessões do PAM e suspenda a entrega de credenciais.', 'If another account is affected, end all PAM sessions and suspend the issue of credentials.'),
      t('Se um controlador do directório estiver afectado, isole-o e mantenha um limpo.', 'If a directory controller is affected, isolate it and keep a clean one.'),
      t('Confirme que as contas cortadas já não entram e que não surgiram contas novas.', 'Confirm that the accounts cut can no longer log in and that no new accounts have appeared.'),
      t('Registe as horas e a lista de contas cortadas.', 'Record the times and the list of accounts cut.'),
    ],
    order: t(
      'Garanta primeiro a conta de emergência e a monitorização. Nunca desactive todos os administradores antes de confirmar que a conta de emergência funciona.',
      'Secure the break-glass account and monitoring first. Never disable every administrator before confirming that the break-glass account works.',
    ),
    evidenceFirst: [
      t('Registos de início de sessão e de alterações ao directório', 'Login records and directory change logs'),
      t('Gravações das sessões do PAM', 'PAM session recordings'),
      t('Memória dos servidores onde a conta esteve activa', 'Memory of the servers where the account was active'),
    ],
    clientImpact: t('Nenhum, se só forem cortadas contas de pessoas. Cortar uma conta de serviço pode parar o canal que a usa.', 'None if only personal accounts are cut. Cutting a service account may stop the channel that uses it.'),
  },
];

/**
 * Groups whose card is still to be written. An endpoint whose group is neither here nor in `cards` fails the build (REG-4).
 * This list must be empty before release.
 */
export const pendingCards: string[] = [
  'websites', 'internet-banking', 'public-apis', 'dns', 'email', 'remote-access', 'cloud-saas', 'mobile-money', 'atm', 'cards',
  'contact-centre', 'ai-assistants', 'social', 'interbank', 'swift', 'telecoms', 'group-links', 'core-banking', 'virtualisation',
  'data-stores', 'backups', 'integration', 'branches', 'workstations', 'servers', 'build-pipeline', 'monitoring', 'ai-agents',
];
