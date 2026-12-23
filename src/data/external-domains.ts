/** The only outside domains a page may link to (SEC-1). The build fails on any other. */
export const externalDomains: readonly string[] = [
  'creativecommons.org',
  'www.bancomoc.mz',
  'www.incm.gov.mz',
  'ncsirt.mz',
  'www.first.org',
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
