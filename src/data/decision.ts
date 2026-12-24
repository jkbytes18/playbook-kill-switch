import { t, type levelIds, type Text } from './types.ts';

/** From the smallest cut to the largest (KS-4). `lines` is the wording inside the diagram. */
export const decisionTree: { question: Text; lines: { pt: string[]; en: string[] }; level: (typeof levelIds)[number] }[] = [
  { level: 'N1', question: t('O ataque está numa só conta, posto ou chave?', 'Is the attack in a single account, workstation or key?'), lines: { pt: ['Uma só conta,', 'posto ou chave?'], en: ['One account,', 'workstation or key?'] } },
  { level: 'N2', question: t('Está numa só aplicação ou interface?', 'Is it in a single application or interface?'), lines: { pt: ['Uma só aplicação', 'ou interface?'], en: ['One application', 'or interface?'] } },
  { level: 'N3', question: t('Está num canal ou segmento de rede?', 'Is it in one channel or network segment?'), lines: { pt: ['Um canal ou', 'segmento de rede?'], en: ['One channel or', 'network segment?'] } },
  { level: 'N4', question: t('Vem de fora e não sabe por onde?', 'Is it coming from outside, and you do not know where?'), lines: { pt: ['Vem de fora, sem', 'saber por onde?'], en: ['From outside, but', 'unknown where?'] } },
  { level: 'N5', question: t('O atacante já controla identidades ou sistemas de gestão?', 'Does the attacker already control identities or management systems?'), lines: { pt: ['Controla identidades', 'ou a gestão?'], en: ['Controls identities', 'or management?'] } },
];

/** How sure the team must be, and what that allows (KS-4). Proposals. */
export const confidence: { name: Text; signs: Text; allows: Text }[] = [
  {
    name: t('Alta', 'High'),
    signs: t('Dois sinais independentes, ou uma regra já testada sem falsos alertas', 'Two independent signals, or a rule already tested with no false alerts'),
    allows: t('Isolamento automático em N1, e em N2 já testado e aprovado. Uma pessoa decide N3. Duas pessoas decidem N4, N5 e os isolamentos mais sensíveis', 'Automatic isolation at N1, and at N2 if already tested and approved. One person decides N3. Two people decide N4, N5 and the most sensitive isolations'),
  },
  {
    name: t('Média', 'Medium'),
    signs: t('Um sinal forte, ainda sem confirmação', 'One strong signal, not yet confirmed'),
    allows: t('Uma pessoa pode agir em N1 e N2, salvo nos isolamentos mais sensíveis. Para N3 ou superior, procure o segundo sinal enquanto prepara a acção', 'One person may act at N1 and N2, except for the most sensitive isolations. For N3 or above, look for the second signal while preparing the action'),
  },
  {
    name: t('Baixa', 'Low'),
    signs: t('Um sinal fraco, que pode ter outra explicação', 'One weak signal that may have another explanation'),
    allows: t('Não isole. Acompanhe de perto, guarde registos e volte a avaliar', 'Do not isolate. Monitor closely, keep logs and assess again'),
  },
];
