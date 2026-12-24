import { t, type Text } from './types.ts';

/** Official reporting channels (REP-10). Facts from docs/RESEARCH.md. */
export const channelIds = ['bdm-incident', 'bdm-outage', 'national', 'sector'] as const;
export type ChannelId = (typeof channelIds)[number];
export interface Channel {
  id: ChannelId;
  name: Text;
  use: Text;
  /** Shown as plain text, so that a tap never leaves the page or opens another program. */
  contacts: Text[];
  link?: { url: string; name: Text };
  sources: string[];
  toConfirm: Text | null;
}
const same = (s: string) => t(s, s);

export const channels: Channel[] = [
  {
    id: 'bdm-incident', name: t('Banco de Moçambique: incidentes', 'Banco de Moçambique: incidents'),
    use: t('Incidentes tecnológicos e cibernéticos', 'Technology and cyber incidents'),
    contacts: [t('Portal BSA', 'BSA portal'), t('Se o portal não funcionar: dsp_riscocibernetico@bancomoc.mz', 'If the portal is down: dsp_riscocibernetico@bancomoc.mz')],
    sources: ['L-03'], toConfirm: null,
  },
  {
    id: 'bdm-outage', name: t('Banco de Moçambique: pagamentos parados', 'Banco de Moçambique: payment outages'),
    use: t('Indisponibilidade de pagamentos electrónicos', 'Electronic payments unavailable'),
    contacts: [same('snp_incidentes@bancomoc.mz')],
    sources: ['L-05'], toConfirm: null,
  },
  {
    id: 'national', name: t('CSIRT Nacional: nCSIRT.Mz', 'National CSIRT: nCSIRT.Mz'),
    use: t('Incidentes cibernéticos', 'Cyber incidents'),
    contacts: [same('reportar@csirt.mz'), t('Fora do horário de expediente: (+258) 21 49 87 86/7', 'Out of hours: (+258) 21 49 87 86/7')],
    link: { url: 'https://ncsirt.mz/formulario_ncsirt/inicio.php', name: t('Formulário do nCSIRT.Mz', 'nCSIRT.Mz form') },
    sources: ['L-08'], toConfirm: t('A página inicial do nCSIRT.Mz indica outro endereço: ncsirt@ncsirt.mz.', 'The nCSIRT.Mz home page gives a different address: ncsirt@ncsirt.mz.'),
  },
  {
    id: 'sector', name: t('CSIRT do sector financeiro', 'Financial-sector CSIRT'),
    use: t('Incidentes cibernéticos do sector', 'Cyber incidents in the sector'),
    contacts: [], sources: ['L-14'], toConfirm: t('Consta como em criação. Não foi encontrado nenhum contacto publicado: use o CSIRT Nacional.', 'It is listed as being created. No published contact was found: use the National CSIRT.'),
  },
];
