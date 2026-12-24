import { t, type Stage, type StageId, type Text } from './types.ts';

/** Targets from first malicious action to confirmed cut (KS-5). Proposals to validate by testing. */
export const stages: Record<StageId, Stage> = {
  detect: {
    name: t('Detectar', 'Detect'), minutes: 5,
    delay: t('Alertas perdidos entre muitos outros, ou registos que chegam tarde', 'Alerts lost among many others, or logs that arrive late'),
    mechanism: t('Alertas ligados às interfaces do registo, monitorização 24 horas por dia e regras ajustadas todos os meses', 'Alerts tied to the endpoints in the register, 24-hour monitoring and rules tuned every month'),
  },
  triage: {
    name: t('Avaliar', 'Triage'), minutes: 5,
    delay: t('Ninguém sabe o que é a interface, nem quem responde por ela', 'Nobody knows what the endpoint is, or who owns it'),
    mechanism: t('Registo actualizado, ficha de isolamento aberta a partir do alerta e SOAR que reúne os dados', 'Up-to-date register, isolation card opened from the alert and SOAR that gathers the data'),
  },
  decide: {
    name: t('Decidir', 'Decide'), minutes: 3,
    delay: t('Espera por um responsável que não atende', 'Waiting for a manager who does not answer'),
    mechanism: t('Autoridade delegada por nível, alterações de emergência previamente aprovadas, comunicação fora da rede e escala com substitutos', 'Authority delegated by level, emergency changes approved in advance, out-of-band communication and a rota with deputies'),
  },
  execute: {
    name: t('Executar', 'Execute'), minutes: 5,
    delay: t('Regras escritas sem a devida preparação, acessos em falta ou fornecedor que não responde', 'Rules written without proper preparation, missing access or a vendor who does not reply'),
    mechanism: t('Regras já preparadas, uma só consola de isolamento, contas de emergência e contratos com cláusula e prazo de isolamento', 'Rules prepared in advance, one isolation console, break-glass accounts and contracts with an isolation clause and time limit'),
  },
  verify: {
    name: t('Confirmar', 'Verify'), minutes: 2,
    delay: t('Confia-se na consola, sem testar de fora', 'Trusting the console without testing from outside'),
    mechanism: t('Teste preparado para cada ficha, de fora e de dentro, e exercícios regulares', 'A test prepared for each card, from outside and inside, and regular exercises'),
  },
};
export const totalMinutes = Object.values(stages).reduce((sum, s) => sum + s.minutes, 0);

/** Average breakout time in 2025, from source T-10. */
export const breakoutMinutes = 29;

/** Measures (KS-8). */
export const kpis: { name: Text; how: Text }[] = [
  { name: t('Tempo médio de detecção (MTTD)', 'Mean time to detect (MTTD)'), how: t('Da primeira acção maliciosa até ao alerta', 'From the first malicious action to the alert') },
  { name: t('Tempo de decisão', 'Time to decide'), how: t('Do alerta avaliado até à ordem de isolamento', 'From the triaged alert to the order to isolate') },
  { name: t('Tempo de isolamento', 'Time to isolate'), how: t('Da ordem até ao isolamento aplicado', 'From the order to the isolation being in place') },
  { name: t('Tempo de confirmação', 'Verification time'), how: t('Do isolamento aplicado até ao teste que o confirma', 'From the isolation being in place to the test that confirms it') },
  { name: t('Taxa de falsas activações', 'False activation rate'), how: t('Isolamentos sem ataque real, divididos pelo total de isolamentos', 'Isolations with no real attack, divided by all isolations') },
  { name: t('Interfaces com kill switch testado', 'Endpoints with a tested kill switch'), how: t('Interfaces com teste aprovado, divididas pelo total de interfaces registadas', 'Endpoints with a passed test, divided by all those registered') },
];
