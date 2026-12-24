import { site } from './site.ts';
import { t, type Text } from './types.ts';

/** What changed in each version, newest first. The first entry must be the current version. */
export const versions: { version: string; date: string; changes: Text }[] = [
  { version: site.version, date: site.reviewed, changes: t('Modelo de governação corporativa com mandatos, três linhas de defesa e segregação de funções. Português de Moçambique revisto e inglês alinhado', 'Corporate governance model with mandates, three lines of defence and segregation of duties. Mozambican Portuguese revised and English aligned') },
  { version: '0.1.0', date: '2026-12-23', changes: t('Primeira versão, com todas as áreas do playbook nos dois idiomas', 'First version, with every area of the playbook in both languages') },
];
