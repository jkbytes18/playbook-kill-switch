/** Cleaning and checks for everything typed in the alert tool. Pure functions: nothing here sends, stores or logs. */

export interface Limit {
  /** Most characters kept. */
  max: number;
  /** Most lines kept. One means a single-line field. */
  lines: number;
}

const segments = (s: string): string[] => [...s];

/**
 * Removes characters that hide text or change its direction, which can disguise a link (TM-03).
 * Also limits stacked accents, length and lines, so that no input can break the image.
 */
export function clean(input: string, { max, lines }: Limit): string {
  const text = input
    .slice(0, max * 8)
    .replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n')
    .normalize('NFC')
    .replace(/[\t\v\f]/g, ' ')
    // Before the spaces below: one hidden character, U+FEFF, also counts as a space.
    .replace(/(?!\n)[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{DI}]/gu, '')
    .replace(/[^\S\n]|\u2800/gu, ' ')
    .replace(/(\p{M}{2})\p{M}+/gu, '$1')
    .replace(/ {2,}/g, ' ');
  const parts = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const kept = [...parts.slice(0, lines - 1), parts.slice(lines - 1).join(' ')].filter(Boolean).join('\n');
  return segments(kept).slice(0, max).join('').trim();
}

/** File endings that are not also top-level domains, so "malware.exe" stays readable. */
const fileName = /^[^.]+\.(?:exe|dll|docx?|docm|xlsx?|xlsm|pptx?|pdf|js|vbs|ps1|bat|cmd|lnk|iso|img|html?|txt|apk|msi|scr|rar|7z|jar|hta|php)$/i;

const dots = (s: string): string => s.replaceAll('.', '[.]');

/** Undoes the usual ways of writing a harmless address, so that every address ends up written the same way. */
const refang = (s: string): string =>
  s
    .replace(/\[\.\]|\(\.\)|\{\.\}|[[({]dot[\])}]|[\u3002\uff0e\uff61]/gi, '.')
    .replace(/\[@\]|[[({]at[\])}]|\uff20/gi, '@')
    .replace(/\[:\]|\uff1a/g, ':')
    .replace(/\bhxxp/gi, 'http');

/**
 * Makes links, domains, e-mails and IP addresses impossible to tap in WhatsApp.
 * Running it twice changes nothing more.
 */
export function defang(input: string): string {
  return refang(input)
    .replace(/https?:[\\/]*(?=[^\s\\/])/gi, (m) => `hxxp${/^https/i.test(m) ? 's' : ''}[:]//`)
    .replace(/([a-z][a-z0-9+.-]*):\/\//gi, '$1[:]//')
    .replace(/\b(mailto|tel|sms|javascript|data|whatsapp|intent|file):(?=\S)/gi, '$1[:]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, dots)
    .replace(/(?<![\p{L}\p{N}_-])(?:[\p{L}\p{N}_-]+\.)+\p{L}[\p{L}\p{N}-]+/gu, (m) => (fileName.test(m) ? m : dots(m)))
    .replace(/(?<=\S)@(?=\S)/g, '[@]')
    .replace(/(?<![\p{L}\p{N}:])[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,7}(?![\p{L}\p{N}:])/giu, (m) =>
      m.includes('::') || m.split(':').length === 8 ? m.replaceAll(':', '[:]') : m);
}

function luhn(digits: string): boolean {
  let sum = 0;
  segments(digits).reverse().forEach((c, i) => {
    const n = Number(c) * (i % 2 ? 2 : 1);
    sum += n > 9 ? n - 9 : n;
  });
  return sum % 10 === 0;
}

/** Length and first digits used by payment cards. Without this, long phone numbers would raise false alarms. */
const cardShape = /^(?:3\d{13,18}|[456]\d{12,18}|2(?:22[1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720)\d{12})$/;

/** True if the text holds something that looks like a card number, however its digits are grouped. */
export function hasCard(input: string): boolean {
  const text = input.normalize('NFKC')
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String((c.codePointAt(0) ?? 0) & 15))
    .replace(/[\p{Pd}\u2212]/gu, '-')
    // Two IP addresses in a row have as many digits as a card.
    .replace(/(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.]*\d)/g, 'IP');
  // A run of digits in groups. A line break does not hide a number.
  for (const { 0: run, index } of text.matchAll(/(?<![\p{L}\p{N}])\d+(?:[ \n._/-]{1,3}\d+)*(?![\p{L}\p{N}])/gu)) {
    const groups = run.split(/\D+/);
    // An international phone number has at most 15 digits.
    const phone = text[index - 1] === '+' && groups.join('').length <= 15;
    if (phone) continue;
    for (let from = 0; from < groups.length; from++) {
      let digits = '';
      for (let to = from; to < groups.length && digits.length < 19; to++) {
        digits += groups[to] ?? '';
        if (cardShape.test(digits) && luhn(digits)) return true;
      }
    }
  }
  return false;
}

/** True if the text seems to show the Institution's inside: a private address, an internal name or a register ID (REP-3). */
export function looksInternal(input: string): boolean {
  const text = refang(input);
  return /(?<![\d.])(?:10(?:\.\d{1,3}){3}|127(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|169\.254(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?![\d.]*\d)/.test(text)
    || /(?<![\p{L}\p{N}:])f(?:[cd][0-9a-f]{2}|e[89ab][0-9a-f]):[0-9a-f:]+/iu.test(text)
    || /\b(?:EXT|INT)[-\s]?\d{3}\b/i.test(text)
    || /[\p{L}\p{N}]\.(?:local|internal|intranet|lan|corp|home|private)(?![\p{L}\p{N}])/iu.test(text);
}
