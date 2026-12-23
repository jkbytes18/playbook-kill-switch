import { site } from './site.ts';
import { t, type Text } from './types.ts';

/** What changed in each version, newest first. The first entry must be the current version. */
export const versions: { version: string; date: string; changes: Text }[] = [
  { version: site.version, date: site.reviewed, changes: t('Primeira versão, com todas as áreas do playbook nos dois idiomas', 'First version, with every area of the playbook in both languages') },
];
