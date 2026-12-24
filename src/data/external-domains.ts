/** The only outside domains a page may link to (SEC-1). The build fails on any other. */
export const externalDomains: readonly string[] = [
  'creativecommons.org',
  'www.bancomoc.mz',
  'www.incm.gov.mz',
  'ncsirt.mz',
  // Mind maps (MAP-47)
  'intic.gov.mz',
  'www.intic.gov.mz',
  'atdi.gov.mz',
  'csirt.gov.mz',
  'www.pgr.gov.mz',
  // Not official: shown as such next to every link
  'leiciber.co.mz',
  'www.first.org',
  'www.theiia.org',
  'www.coso.org',
  'csrc.nist.gov',
  'www.nist.gov',
  'attack.mitre.org',
  'www.cisa.gov',
  'www.fsb.org',
  'www.bis.org',
  'cloud.google.com',
  'anthropic.com',
  'fsscc.org',
  'cyber.gc.ca',
  'www.imf.org',
  'assets.publishing.service.gov.uk',
];

/**
 * Buttons that open WhatsApp with nothing in it (REP-4). Allowed only when they match exactly,
 * so an address that carries text stops the build.
 */
export const emptyWhatsApp = { phone: 'whatsapp://send', computer: 'https://web.whatsapp.com/' } as const;
