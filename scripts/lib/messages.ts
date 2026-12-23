import { fill, messageFields, smsParts, withoutAccents, type FieldId, type Situation } from '../../src/data/client-messages.ts';
import type { Lang } from '../../src/i18n/index.ts';

const both = (words: string) => new RegExp(`(?<![\\p{L}])(?:${words})`, 'iu');
/** Wording that may never reach a client. */
const forbidden: [string, Record<Lang, RegExp>][] = [
  ['alarming word (CC-4)', {
    pt: both('ataque|atacant|atacad|pirata|hacker|invas|invadi|crise|grave|cibern|perig|p[âa]nico|emerg[êe]ncia|roub'),
    en: both('attack|hack|pirate|intru|breach|crisis|serious|severe|cyber|danger|panic|emergency|stolen|theft'),
  }],
  ['detail that clients must not get (CC-3)', {
    pt: both('malware|v[íi]rus|ransomware|phishing|vulnerab|ioc\\b|kill switch|n[1-5]\\b|servidor|firewall|base de dados|fornecedor|provedor|culpa|suspeit'),
    en: both('malware|virus|ransomware|phishing|vulnerab|ioc\\b|kill switch|n[1-5]\\b|server|firewall|database|vendor|supplier|fault\\b|blame|suspect'),
  }],
  ['false cause or early promise (CC-5)', {
    pt: both('manuten[çc]|falha|avaria|problema t[ée]cnic|erro t[ée]cnic|segur[oa]s?\\b|garant|est[áa] tudo bem|n[ãa]o se preocupe|sem motivo|tudo resolvido|em breve'),
    en: both('maintenance|technical|glitch|safe\\b|secure\\b|guarantee|everything is fine|do not worry|no need to worry|everything is solved|(?<!as )soon\\b'),
  }],
];
const link = /https?:|www\.|\b[a-z0-9-]+\.(?:com|mz|net|org|co)\b|clique|\bclick|\blink/i;
const pinReminder = { pt: /[Nn]unca (?:lhe )?pedimos PIN/, en: /[Ww]e never ask for your PIN/ };
const updateTime = /\{(?:time|date)\}/;

const tokens = (s: string) => [...s.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1] ?? '').sort().join();

/** Every rule of SPEC section 9 that a machine can check. Empty means that all texts pass. */
export function messageProblems(situations: Situation[]): string[] {
  const problems: string[] = [];
  if (situations.length !== 5) problems.push('messages: the five situations of CC-6 are needed');
  for (const s of situations) {
    const texts = {
      sms: [s.sms], email: [s.email.subject, ...s.email.body], notice: [s.notice.title, s.notice.text],
      social: [s.social], script: s.script, answers: s.questions.map((q) => q.answer),
    };
    if (s.questions.length < 3) problems.push(`${s.id}: too few questions`);
    for (const [format, list] of Object.entries(texts)) {
      const at = `${s.id} ${format}`;
      for (const x of list) if (tokens(x.pt) !== tokens(x.en)) problems.push(`${at}: the languages use different fields`);
      for (const lang of ['pt', 'en'] as const) {
        const text = list.map((x) => x[lang]).join('\n');
        if (list.some((x) => !x[lang].trim())) problems.push(`${at}: text missing in ${lang}`);
        for (const [name, pattern] of forbidden) {
          const found = pattern[lang].exec(text);
          if (found) problems.push(`${at} ${lang}: ${name}: ${found[0]}`);
        }
        if (format !== 'sms' && format !== 'answers' && !pinReminder[lang].test(text)) problems.push(`${at} ${lang}: no reminder about PINs (CC-9)`);
      }
    }
    for (const lang of ['pt', 'en'] as const) {
      const sms = s.sms[lang];
      if (link.test(sms)) problems.push(`${s.id} sms ${lang}: links are not allowed (CC-8)`);
      // Each field as long as it may be, in letters that count as one.
      const longest = withoutAccents(fill(sms, lang, (id: FieldId) => {
        const { max } = messageFields[id];
        if (max === null) problems.push(`${s.id} sms ${lang}: field ${id} has no maximum length`);
        return 'x'.repeat(max ?? 0);
      }));
      if (smsParts(longest) !== 1) problems.push(`${s.id} sms ${lang}: ${longest.length} characters with the longest fields (CC-8)`);
      if (!smsParts(withoutAccents(sms).replace(/[{}]/g, ''))) problems.push(`${s.id} sms ${lang}: letters outside the SMS alphabet`);
    }
    // Every message about a service that is not back says when the next one comes (CC-1).
    if (!['reposto'].includes(s.id) && ![s.email.body, [s.notice.text]].flat().some((x) => updateTime.test(x.pt))) problems.push(`${s.id}: no time for the next update`);
  }
  for (const [id, f] of Object.entries(messageFields)) {
    for (const lang of ['pt', 'en'] as const) if (f.max !== null && f.example[lang].length > f.max) problems.push(`field ${id}: the ${lang} example is longer than ${f.max}`);
  }
  return problems;
}
