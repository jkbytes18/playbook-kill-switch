/** The only outside domains a page may link to (SEC-1). The build fails on any other. */
export const externalDomains: readonly string[] = [
  'creativecommons.org',
  'www.bancomoc.mz',
  'www.incm.gov.mz',
  'cloud.google.com',
  'anthropic.com',
  'fsscc.org',
  'cyber.gc.ca',
  'www.imf.org',
  'assets.publishing.service.gov.uk',
];
