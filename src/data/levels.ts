import { roles } from './roles.ts';
import { t, type Level, type levelIds, type Text } from './types.ts';
import { role } from './vocabulary.ts';

/** The five levels (KS-2). Triggers, authority, accountability and times are proposals; `authorises` in the registers comes from here. */
export const levels: Record<(typeof levelIds)[number], Level> = {
  N1: {
    scope: t('Conta, sessão, dispositivo ou chave de API', 'Account, session, device or API key'),
    trigger: t('Sinais claros numa só conta, posto ou chave', 'Clear signs on a single account, workstation or key'),
    authority: role.soc, accountable: roles.cio.name, noReply: t('O analista decide sozinho. O responsável de turno revê a decisão até ao fim do turno', 'The analyst decides alone. The on-duty lead reviews the decision by the end of the shift'), maxMinutes: 15,
  },
  N2: {
    scope: t('Aplicação ou interface', 'Application or interface'),
    trigger: t('O abuso atinge toda a aplicação, ou o isolamento N1 não o conteve', 'The abuse affects the whole application, or the N1 isolation did not contain it'),
    authority: role.soc, accountable: roles.cio.name, noReply: t('O analista decide sozinho e avisa o responsável de turno, que revê a decisão até ao fim do turno', 'The analyst decides alone and tells the on-duty lead, who reviews the decision by the end of the shift'), maxMinutes: 15,
  },
  N3: {
    scope: t('Canal ou segmento de rede', 'Channel or network segment'),
    trigger: t('O ataque passa de um sistema para outro, ou abusa de um canal inteiro', 'The attack moves from one system to another, or abuses a whole channel'),
    authority: role.csirtLead, accountable: roles.cio.name, noReply: t('Decide de imediato o substituto nomeado na escala', 'The deputy named on the rota decides at once'), maxMinutes: 30,
  },
  N4: {
    scope: t('Toda a conectividade externa', 'All external connectivity'),
    trigger: t('Não se sabe por onde entra o ataque, ou os dados saem por vários caminhos', 'Nobody knows where the attack is coming in, or data is leaving by several routes'),
    authority: role.leads, accountable: roles.cio.name, noReply: t('O substituto de quem não responde. São sempre duas pessoas, e nenhuma delas executa', 'The deputy of the person who does not reply. Always two people, and neither of them carries it out'), maxMinutes: 30,
  },
  N5: {
    scope: t('Isolamento total da Instituição', 'Full institutional isolation'),
    trigger: t('O atacante controla identidades ou sistemas de gestão e continua a avançar', 'The attacker controls identities or management systems and is still spreading'),
    authority: role.leadAndExecutive, accountable: roles.executives.name, noReply: t('O segundo administrador executivo de turno substitui o primeiro, e o segundo responsável de turno do CSIRT substitui o primeiro responsável. São sempre duas pessoas. Se nenhum administrador executivo atender, continue a ligar e use os níveis até N4 nas outras interfaces', 'The second on-duty executive replaces the first, and the second CSIRT on-duty lead replaces the first lead. Always two people. If no executive replies, keep calling and use the levels up to N4 on the other endpoints'), maxMinutes: 60,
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
