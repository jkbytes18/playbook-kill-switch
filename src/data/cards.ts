import { clientCards } from './cards/clients.ts';
import { internalCards } from './cards/internal.ts';
import { internetCards } from './cards/internet.ts';
import { partnerCards } from './cards/partners.ts';
import { t, type ShutdownCard } from './types.ts';

/** Shutdown cards (KS-3). Everything else on a card comes from the linked endpoints. */
export const cards: ShutdownCard[] = [
  {
    id: 'mobile-apis',
    title: t('Suspender as APIs de mobile banking', 'Suspend the mobile banking APIs'),
    summary: t(
      'Contém o abuso das APIs móveis sem parar os outros canais. A suspensão é feita na gateway, com uma regra já preparada.',
      'Contains abuse of the mobile APIs without stopping the other channels. The suspension is made on the gateway, with a rule prepared in advance.',
    ),
    trigger: [
      t('Pedidos automáticos a testar rotas, contas ou limites em grande volume', 'Automated requests testing routes, accounts or limits in high volume'),
      t('Transferências anormais em várias contas ao mesmo tempo', 'Unusual transfers in several accounts at the same time'),
      t('Exploração confirmada de uma falha na API', 'Confirmed exploitation of an API flaw'),
    ],
    steps: [
      t('Anote a hora de início e avise o responsável pelos canais digitais por canal alternativo.', 'Write down the start time and warn the head of digital channels over an alternative channel.'),
      t('Se o abuso atingir só uma rota ou chave, bloqueie apenas essa e siga para o passo 5.', 'If only one route or key is being abused, block only that one and go to step 5.'),
      t('Active na gateway a regra preparada que recusa todas as rotas móveis.', 'Turn on the prepared gateway rule that refuses all mobile routes.'),
      t('Termine todas as sessões móveis e revogue as chaves activas.', 'End all mobile sessions and revoke the active keys.'),
      t('Confirme a suspensão a partir de uma rede móvel externa.', 'Confirm the suspension from an outside mobile network.'),
      t('Se a regra falhar, bloqueie na firewall o endereço público da gateway móvel.', "If the rule fails, block the mobile gateway's public address on the firewall."),
      t('Mostre na aplicação a mensagem de indisponibilidade aprovada, sem links.', 'Show the approved outage message in the app, with no links.'),
      t('Registe a hora da suspensão e entregue a lista de pagamentos por reconciliar.', 'Record the time of the suspension and hand over the list of payments to reconcile.'),
    ],
    order: t(
      'Comece por suspender estas APIs, e não pela camada de integração. O internet banking usa outra rota: verifique-o de seguida, porque o atacante pode mudar de canal.',
      'Start by suspending these APIs, not the integration layer. Internet banking uses another route: check it straight afterwards, because the attacker may switch channel.',
    ),
    evidenceFirst: [
      t('Registos da gateway da última hora', 'Gateway logs for the last hour'),
      t('Lista de sessões e chaves activas', 'List of active sessions and keys'),
      t('Pedidos suspeitos completos, com hora e origem', 'Complete suspicious requests, with time and origin'),
    ],
    clientImpact: t('A aplicação móvel deixa de funcionar. O dinheiro e os outros canais não são afectados pela suspensão.', 'The mobile app stops working. Money and the other channels are not affected by the suspension.'),
  },
  {
    id: 'identity',
    title: t('Bloquear contas privilegiadas e o directório', 'Block privileged accounts and the directory'),
    summary: t(
      'Retira ao atacante as contas que lhe permitem avançar para outros sistemas. Comece pela conta comprometida e só alargue o bloqueio se for necessário.',
      'Takes away the accounts that let the attacker move to other systems. Start with the compromised account and block more only if needed.',
    ),
    trigger: [
      t('Conta de administração usada fora do horário, do local ou do PAM', 'Admin account used outside its hours, location or the PAM'),
      t('Criação de contas ou permissões sem pedido aprovado', 'Accounts or permissions created without an approved request'),
      t('Mesma conta activa em muitos servidores em poucos minutos', 'Same account active on many servers within a few minutes'),
    ],
    steps: [
      t('Entre com a conta de emergência, num posto limpo.', 'Log in with the break-glass account, on a clean workstation.'),
      t('Desactive a conta comprometida e termine todas as suas sessões.', 'Disable the compromised account and end all its sessions.'),
      t('Renove os segredos das contas de serviço que essa conta podia ler.', 'Renew the secrets of the service accounts that account could read.'),
      t('Se houver outra conta afectada, termine todas as sessões do PAM e suspenda a entrega de credenciais.', 'If another account is affected, end all PAM sessions and suspend the issue of credentials.'),
      t('Se um controlador do directório estiver afectado, isole-o e mantenha um limpo.', 'If a directory controller is affected, isolate it and keep a clean one.'),
      t('Confirme que as contas bloqueadas já não iniciam sessão e que não surgiram contas novas.', 'Confirm that the blocked accounts can no longer log in and that no new accounts have appeared.'),
      t('Registe as horas e a lista de contas bloqueadas.', 'Record the times and the list of blocked accounts.'),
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
    clientImpact: t('Nenhum, se só forem bloqueadas contas de pessoas. Bloquear uma conta de serviço pode parar o canal que a usa.', 'None if only individual user accounts are blocked. Blocking a service account may stop the channel that uses it.'),
  },
  ...internetCards,
  ...clientCards,
  ...partnerCards,
  ...internalCards,
];

/**
 * Groups whose card is still to be written. An endpoint whose group is neither here nor in `cards` fails the build (REG-4).
 * This list must be empty before release.
 */
export const pendingCards: string[] = [];
