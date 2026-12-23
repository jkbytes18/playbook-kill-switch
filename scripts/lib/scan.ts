const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Reads the private term list: one per line, # for comments. */
export const parseTerms = (text: string): string[] =>
  text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

/** Ignores case and accents. Short terms must stand alone, or they would match parts of ordinary words. */
export function termMatchers(terms: readonly string[]): ((line: string) => boolean)[] {
  return terms.map((term) => {
    const t = fold(term);
    if (t.length > 4) return (line) => fold(line).includes(t);
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u');
    return (line) => pattern.test(fold(line));
  });
}

const secretPatterns: [string, RegExp][] = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50})/],
  ['AWS key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Google key', /\bAIza[0-9A-Za-z_-]{35}/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}/],
  ['Slack token', /\bxox[abprs]-[0-9A-Za-z-]{10}/],
  ['API key', /\bsk-[A-Za-z0-9_-]{20}/],
  ['JSON web token', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  ['password in an address', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@"'`]+:[^\s/@"'`]+@/i],
  ['assigned secret', /\b(?:password|passwd|secret|token|api[_-]?key)\b["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
];

/** Names the kind of secret, never the value. */
export const secretsIn = (line: string): string[] => secretPatterns.filter(([, p]) => p.test(line)).map(([name]) => name);
