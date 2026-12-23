import { t, type Level, type levelIds, type Text } from './types.ts';
import { role } from './vocabulary.ts';

/** The five levels (KS-2). Triggers, authority and times are proposals; `authorises` in the registers comes from here. */
export const levels: Record<(typeof levelIds)[number], Level> = {
  N1: {
    scope: t('Conta, sessão, dispositivo ou chave de API', 'Account, session, device or API key'),
    trigger: t('Sinais claros numa só conta, posto ou chave', 'Clear signs on a single account, workstation or key'),
    authority: role.soc, noReply: t('O analista decide sozinho', 'The analyst decides alone'), maxMinutes: 15,
  },
  N2: {
    scope: t('Aplicação ou interface', 'Application or interface'),
    trigger: t('O abuso atinge toda a aplicação, ou o corte N1 não o travou', 'The abuse affects the whole application, or the N1 cut did not stop it'),
    authority: role.soc, noReply: t('O analista decide sozinho e avisa o responsável de turno', 'The analyst decides alone and tells the on-duty lead'), maxMinutes: 15,
  },
  N3: {
    scope: t('Canal ou segmento de rede', 'Channel or network segment'),
    trigger: t('O ataque passa de um sistema para outro, ou abusa de um canal inteiro', 'The attack moves from one system to another, or abuses a whole channel'),
    authority: role.csirtLead, noReply: t('Decide logo o substituto nomeado na escala', 'The deputy named on the rota decides at once'), maxMinutes: 30,
  },
  N4: {
    scope: t('Toda a conectividade externa', 'All external connectivity'),
    trigger: t('Não se sabe por onde entra o ataque, ou os dados saem por vários caminhos', 'Nobody knows where the attack is coming in, or data is leaving by several routes'),
    authority: role.leads, noReply: t('O substituto de quem não responde. São sempre duas pessoas', 'The deputy of whoever does not reply. Always two people'), maxMinutes: 30,
  },
  N5: {
    scope: t('Isolamento total da Instituição', 'Full institutional isolation'),
    trigger: t('O atacante controla identidades ou sistemas de gestão e continua a alastrar', 'The attacker controls identities or management systems and is still spreading'),
    authority: role.leadAndExecutive, noReply: t('Um segundo responsável de turno substitui o administrador. São sempre duas pessoas', 'A second on-duty lead replaces the executive. Always two people'), maxMinutes: 60,
  },
};

/**
 * Cuts below N4 that still need two people, because a wrong cut stops payments or the whole Institution (KS-4).
 * This list sets both the approval and the authority shown in the registers. A proposal.
 */
export const twoPersonCuts: { endpoints: readonly string[]; authority: Text; noReply: Text } = {
  endpoints: ['EXT-018', 'EXT-019', 'EXT-020', 'EXT-021', 'EXT-022', 'INT-001', 'INT-005', 'INT-008'],
  authority: role.leadAndExecutive, noReply: levels.N5.noReply,
};

/** How long to wait for a reply before the rule above applies (KS-4). A proposal. */
export const noReplyMinutes = 5;
