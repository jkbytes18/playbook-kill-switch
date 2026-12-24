import { t, type Text, type sequenceIds } from './types.ts';

/** The method, from alert to record (SEQ-1). `short` is the wording inside the diagram. */
export const method: { short: Text; detail: Text }[] = [
  { short: t('Alerta', 'Alert'), detail: t('Receba o alerta e anote a hora de início.', 'Receive the alert and write down the start time.') },
  { short: t('Encontrar no registo', 'Find it in the register'), detail: t('Procure a interface afectada pelo nome, endereço ou zona.', 'Look up the affected endpoint by name, address or zone.') },
  { short: t('Ler nível, dependências e autoridade', 'Read level, dependencies, authority'), detail: t('Veja o que depende dela, quem autoriza e quem executa.', 'See what depends on it, who authorises and who executes.') },
  { short: t('Escolher o menor isolamento eficaz', 'Choose the smallest effective isolation'), detail: t('Prefira o nível mais baixo que contém o ataque.', 'Prefer the lowest level that contains the attack.') },
  { short: t('Executar a sequência', 'Run the sequence'), detail: t('Siga os grupos S0 a S6 e a ficha de isolamento.', 'Follow groups S0 to S6 and the isolation card.') },
  { short: t('Verificar', 'Verify'), detail: t('Confirme, de fora e de dentro, que o isolamento é efectivo.', 'Confirm, from outside and inside, that the isolation is effective.') },
  { short: t('Registar', 'Record'), detail: t('Anote horas, decisões e resultados. Servem para o reporte e para restaurar.', 'Note times, decisions and results. You need them for reporting and for restoring.') },
];

/** Default groups (SEQ-2), each with when it may run in parallel (SEQ-3). Recommendations to adapt. */
export const sequence: Record<(typeof sequenceIds)[number], { name: Text; action: Text; parallel: Text }> = {
  S0: {
    name: t('Proteger a resposta', 'Secure the response'),
    action: t('Comunicação alternativa, registos de eventos, provas e acesso de administração', 'Out-of-band communication, event logs, evidence and admin access'),
    parallel: t('Começa de imediato e continua durante toda a resposta', 'Starts at once and continues throughout the response'),
  },
  S1: {
    name: t('Bloquear identidades', 'Block identities'),
    action: t('Identidade, sessão, chave ou dispositivo comprometido', 'Compromised identity, session, key or device'),
    parallel: t('Em paralelo com S0 e S2', 'In parallel with S0 and S2'),
  },
  S2: {
    name: t('Fechar a entrada', 'Close the entry point'),
    action: t('Ponto de entrada atacado', 'Attacked entry point'),
    parallel: t('Em paralelo com S1', 'In parallel with S1'),
  },
  S3: {
    name: t('Conter a propagação', 'Contain the spread'),
    action: t('Acesso remoto, acesso privilegiado e segmentos de rede', 'Remote access, privileged access and network segments'),
    parallel: t('Em paralelo com S1 e S2, se já houver movimento lateral', 'In parallel with S1 and S2 if lateral movement has started'),
  },
  S4: {
    name: t('Suspender parceiros e pagamentos em risco', 'Suspend partners and payments at risk'),
    action: t('Ligações a parceiros e a sistemas de pagamento, em coordenação com os operadores', 'Partner and payment connections, coordinated with their operators'),
    parallel: t('Avise os operadores enquanto executa S3', 'Warn the operators while running S3'),
  },
  S5: {
    name: t('Isolar sistemas críticos', 'Isolate critical systems'),
    action: t('Sistemas internos críticos, com as transacções liquidadas ou congeladas em segurança', 'Critical internal systems, with transactions settled or frozen safely'),
    parallel: t('Só depois de tratar as transacções em curso', 'Only after dealing with transactions in flight'),
  },
  S6: {
    name: t('Isolamento total', 'Full isolation'),
    action: t('Toda a conectividade externa (N4) ou toda a Instituição (N5)', 'All external connectivity (N4) or the whole Institution (N5)'),
    parallel: t('Último recurso, com autorização de duas pessoas', 'Last resort, authorised by two people'),
  },
};
