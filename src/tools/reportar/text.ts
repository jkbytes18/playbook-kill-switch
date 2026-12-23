/** Cleaning and checks for everything typed in the alert tool. Pure functions: nothing here sends, stores or logs. */

export interface Limit {
  /** Most characters kept. */
  max: number;
  /** Most lines kept. One means a single-line field. */
  lines: number;
}

const segments = (s: string): string[] => [...s];

/** Digits of every script as 0 to 9, so that none can hide a card number. Digits always come in blocks of ten. */
const plainDigits = (s: string): string => s.replace(/(?![0-9])\p{Nd}/gu, (c) => {
  const code = c.codePointAt(0) ?? 0;
  let n = 0;
  while (n < 9 && /\p{Nd}/u.test(String.fromCodePoint(code - n - 1))) n++;
  return String(n);
});

/** Letters written from right to left. They would change the order of an address on the screen. */
const rightToLeft = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefe\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]/gu;

/**
 * Removes characters that hide text or change its direction, which can disguise a link (TM-03).
 * Letters from right to left are shown by their code, and an asterisk cannot make bold text in WhatsApp.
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
    .replace(/(?:(?![0-9])\p{Nd})+/gu, plainDigits)
    .replace(rightToLeft, (c) => `[U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}]`)
    .replaceAll('*', '\u2217')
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
    .replace(/(?<![\p{L}\p{N}\p{M}\p{S}_-])(?:[\p{L}\p{N}\p{M}\p{S}_-]+\.)+\p{L}[\p{L}\p{N}\p{M}-]+/gu, (m) => (fileName.test(m) ? m : dots(m)))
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
  const text = plainDigits(input.normalize('NFKC'))
    // Several dates and times in a row, as in a log, have as many digits as a card.
    .replace(/(?<!\d)20\d\d-[01]\d-[0-3]\d(?!\d)|(?<!\d)(?:0[1-9]|[12]\d|3[01])\/[01]\d\/20\d\d(?!\d)/g, 'D')
    .replace(/(?<![\d:])[0-2]\d:[0-5]\d(?::[0-5]\d)?(?![\d:])/g, 'T')
    // Two IP addresses in a row have as many digits as a card.
    .replace(/(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.]*\d)/g, 'IP');
  // A run of digits in groups, with up to three signs or spaces between them. A letter next to it or a line break does not hide it.
  // A plus sign starts a new number.
  for (const { 0: run, index } of text.matchAll(/\d+(?:[^\p{L}\p{N}+]{1,3}\d+)*/gu)) {
    const groups = run.split(/\D+/);
    // An international phone number has at most 15 digits.
    const all = groups.join('');
    const phone = text[index - 1] === '+' && all.length <= 15 && !/^3[47]\d{13}$/.test(all);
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
