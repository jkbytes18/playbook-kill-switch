import { t, type Text, type levelIds } from './types.ts';

/** Scope of each level (KS-2). */
export const levels: Record<(typeof levelIds)[number], Text> = {
  N1: t('Conta, sessão, dispositivo ou chave de API', 'Account, session, device or API key'),
  N2: t('Aplicação ou interface', 'Application or interface'),
  N3: t('Canal ou segmento de rede', 'Channel or network segment'),
  N4: t('Toda a conectividade externa', 'All external connectivity'),
  N5: t('Isolamento total da Instituição', 'Full institutional isolation'),
};
