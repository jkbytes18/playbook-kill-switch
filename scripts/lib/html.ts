/**
 * The alert tool repeats its strictest rules inside the page, in case the host ever serves it under another
 * address with the general policy. Both apply, so this can only make the page stricter.
 */
export const alertPolicy = "connect-src 'none'; form-action 'none'; img-src blob:";
export const alertPolicyTag = `<meta http-equiv="Content-Security-Policy" content="${alertPolicy}">`;

/** Checks on built HTML. The input is our own build output, which is regular, so patterns are enough. */
export function htmlProblems(html: string): string[] {
  const rules: [RegExp, string][] = [
    [/<style[\s>]/i, 'inline style element'],
    [/<[^>]+\sstyle\s*=/i, 'style attribute'],
    [/<script(?![^>]*\ssrc=)[^>]*>/i, 'inline script'],
    [/<[^>]+\son[a-z]+\s*=/i, 'inline event handler'],
    [/<!--/, 'HTML comment'],
    [/(?:href|src|action)\s*=\s*["']?\s*(?:javascript|data|vbscript):/i, 'script or data address'],
    [/<(?:iframe|object|embed|base|form)[\s>]/i, 'forbidden element'],
    [/<meta[^>]+http-equiv/i, 'http-equiv meta element'],
    // Characters that hide text or change its direction (SEC-6).
    [/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]|[\u{E0000}-\u{E007F}]/u, 'hidden or direction character'],
  ];
  return rules.filter(([pattern]) => pattern.test(html)).map(([, name]) => name);
}

export const attributes = (html: string, tag: string, name: string): string[] =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${name}="([^"]*)"`, 'gi'))].map((m) => (m[1] ?? '').replaceAll('&amp;', '&'));

export const sectionIds = (html: string): string[] => attributes(html, 'section', 'id');
export const allIds = (html: string): string[] => attributes(html, '[a-z0-9]+', 'id');
