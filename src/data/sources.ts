import type { Source } from './types.ts';

/** Same ids as docs/RESEARCH.md. Only documents that were opened and read are listed. */
const checked = '2026-12-23';
export const sources: Record<string, Source> = {
  'L-01': {
    title: 'Aviso n.º 2/GBM/2024: directrizes de gestão do risco e resiliência cibernética',
    publisher: 'Banco de Moçambique', date: '2024-03-15', checked,
    url: 'https://www.bancomoc.mz/media/53rfngce/aviso-n-º-02-gbm-2024-directrizes-de-gestão-do-risco-e-resilência-cibernética.pdf',
  },
  'L-02': {
    title: 'Aviso n.º 8/GBM/2025, de 9 de Dezembro: directrizes de reporte de incidentes tecnológicos e cibernéticos',
    publisher: 'Banco de Moçambique', date: '2025-12-09', checked,
    url: 'https://www.bancomoc.mz/media/ztwd33tl/aviso-n-8-gbm-2025-de-09-de-dezembro-directrizes-de-reporte-de-incidentes-tecnolo-gicos-e-ciberne-ticos.pdf',
  },
  'L-03': {
    title: 'Circular n.º 01/EFI/2026, de 14 de Janeiro: modelo de reporte de incidentes tecnológicos e cibernéticos',
    publisher: 'Banco de Moçambique', date: '2026-01-14', checked,
    url: 'https://www.bancomoc.mz/media/fjdnqd0a/circular-n-º-1-efi-2026-de-14-de-janeiro-modelo-de-reporte-de-incidentes-tecnológicos-e-cibernéticos.pdf',
  },
  'L-04': {
    title: 'Aviso n.º 2/GBM/2026, de 2 de Junho: regras de ligação à Rede Única Nacional',
    publisher: 'Banco de Moçambique', date: '2026-06-02', checked,
    url: 'https://www.bancomoc.mz/media/wztpx2vc/aviso-2-gbm-2026-de-2-de-junho-regras-de-ligação-à-rede-única-de-pagamentos.pdf',
  },
  'L-05': {
    title: 'Circular de 2 de Novembro de 2026: reporte sobre indisponibilidade e incidentes no âmbito da Rede Única Nacional',
    publisher: 'Banco de Moçambique', date: '2026-11-02', checked,
    url: 'https://www.bancomoc.mz/media/ropptqij/circular-02oef2026-reporte-sobre-indisponibilidade-e-incidentes-no-âmbito-da-rede-única-nacional.pdf',
  },
  'L-06': {
    title: 'Aviso n.º 1/GBM/2026: Sistema de Pagamentos Instantâneos',
    publisher: 'Banco de Moçambique', date: '2026-02-25', checked,
    url: 'https://www.bancomoc.mz/media/1bwihts1/aviso-1-gbm-2026.pdf',
  },
  'L-07': {
    title: 'Lei n.º 13/2026, de 1 de Julho: segurança cibernética',
    publisher: 'Boletim da República', date: '2026-07-01', checked,
    url: 'https://www.incm.gov.mz/?sdm_process_download=1&download_id=5244',
  },
  'L-08': {
    title: 'RFC 2350: nCSIRT.Mz, versão 1.1',
    publisher: 'nCSIRT.Mz', date: '2026-07-13', checked,
    url: 'https://ncsirt.mz/wp-content/uploads/2026/08/RFC_2350_nCSIRT_Mz.pdf',
  },
  'L-11': {
    title: 'Aviso n.º 6/GBM/2026, de 18 de Agosto: processamento e armazenamento de dados',
    publisher: 'Banco de Moçambique', date: '2026-08-31', checked,
    url: 'https://www.bancomoc.mz/media/j2fgaf3a/aviso-6_gbm_2026-de-18-de-agosto_-br_166_i_série_2026_31-de-agosto.pdf',
  },
  'L-12': {
    title: 'Aviso n.º 1/GBM/2024, de 15 de Março: fundos próprios e limites prudenciais das empresas prestadoras de serviços de pagamentos',
    publisher: 'Banco de Moçambique', date: '2024-03-15', checked,
    url: 'https://www.bancomoc.mz/media/h1vdblwj/aviso-n-º-1-gbm-2024-estabelece-normas-sobre-fundos-próprios-e-limites-prudenciais-das-empresas-prestadoras-de-serviços-de-pagamento.pdf',
  },
  'L-13': {
    title: 'Circular n.º 03/EFI/2025, de 19 de Novembro: auto-avaliação do risco cibernético (página do regulador)',
    publisher: 'Banco de Moçambique', date: '2025-11-24', checked,
    url: 'https://www.bancomoc.mz/pt/media/noticias/circular-n-º-03-efi-2025-de-19-de-novembro-auto-avaliação-do-risco-cibernético/',
  },
  'L-14': {
    title: 'Rede Nacional de CSIRTs: equipas activas e em criação',
    publisher: 'nCSIRT.Mz', date: '2026', checked,
    url: 'https://ncsirt.mz/csirts/',
  },
  'F-01': {
    title: 'SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management',
    publisher: 'NIST', date: '2025-04', checked,
    url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
  },
  'F-02': {
    title: 'SP 800-61 Rev. 2: Computer Security Incident Handling Guide (retirado em Abril de 2025)',
    publisher: 'NIST', date: '2012-08', checked,
    url: 'https://csrc.nist.gov/pubs/sp/800/61/r2/final',
  },
  'F-08': {
    title: 'Traffic Light Protocol (TLP), version 2.0',
    publisher: 'FIRST', date: '2022-08', checked,
    url: 'https://www.first.org/tlp/',
  },
  'F-18': {
    title: 'Statement of Position on the Three Lines Model',
    publisher: 'The Institute of Internal Auditors', date: '2026', checked,
    url: 'https://www.theiia.org/globalassets/site/resources/statements-of-position/tlm_assurance_advice_support_effective_gov_en.pdf',
  },
  'F-19': {
    title: 'Enterprise Risk Management: Integrating with Strategy and Performance. Executive Summary',
    publisher: 'COSO', date: '2017-06', checked,
    url: 'https://www.coso.org/_files/ugd/3059fc_61ea5985b03c4293960642fdce408eaa.pdf',
  },
  'T-01': {
    title: 'GTIG AI Threat Tracker: Agentic Threat Activity Crosses a Significant Threshold',
    publisher: 'Google Threat Intelligence Group', date: '2026-11-17', checked,
    url: 'https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold',
  },
  'T-03': {
    title: 'Countering misuse of AI: September 2026',
    publisher: 'Anthropic', date: '2026-09', checked,
    url: 'https://anthropic.com/threat-intelligence-report-september-2026',
  },
  'T-06': {
    title: 'AI-Generated Fraud in the Financial Sector: Threat Categories and Defense Strategies',
    publisher: 'FSSCC, FS-ISAC', date: '2026', checked,
    url: 'https://fsscc.org/wp-content/uploads/2026/03/FSSCC-AI-Generated-Fraud.pdf',
  },
  'T-10': {
    title: 'Artificial Intelligence and Cybersecurity in the Financial Sector (IMF Note 2026/005)',
    publisher: 'International Monetary Fund', date: '2026-06', checked,
    url: 'https://www.imf.org/-/media/files/publications/imf-notes/2026/english/insea2026005.pdf',
  },
  'P-02': {
    title: 'Reconnection Framework Best Practice: Technical Annex',
    publisher: 'G7 Cyber Expert Group', date: '2026', checked,
    url: 'https://assets.publishing.service.gov.uk/media/6a6a24210ddb7e4831c629de/G7_Cyber_Expert_Group_Reconnection_Framework_Best_Practice_Technical_Annex.pdf',
  },
  'T-09': {
    title: 'Careful adoption of agentic AI',
    publisher: 'Canadian Centre for Cyber Security and partner agencies', date: '2026', checked,
    url: 'https://cyber.gc.ca/en/guidance/careful-adoption-agentic-ai',
  },
};
