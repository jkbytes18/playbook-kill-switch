import { deadlines } from '../../src/data/deadlines.ts';
import { contentOf, documentOf, templateGroups, templateIds, templates } from '../../src/data/templates/index.ts';
import { textSchema } from '../../src/data/types.ts';
import { plainText } from '../../src/tools/docx.ts';
import { strayDeadlines } from './deadlines.ts';

const looksReal = /\b\d{1,3}(?:\.\d{1,3}){3}\b|\bhttps?:|@[a-z]|\+?\d[\d ]{6,}\d/i;

/** Complete in both languages, with fields to fill in and nothing real (PB-6). */
export function templateProblems(): string[] {
  const problems: string[] = [];
  const grouped: string[] = Object.values(templateGroups).flat();
  if ([...grouped].sort().join() !== [...templateIds].sort().join()) problems.push('templates: every template must be in one group');
  const files = templateIds.flatMap((id) => [templates[id].file.pt, templates[id].file.en]);
  for (const f of files) if (!/^[a-z0-9-]+\.docx$/.test(f) || files.indexOf(f) !== files.lastIndexOf(f)) problems.push(`template file name: ${f}`);
  for (const id of templateIds) {
    const m = templates[id];
    for (const v of [m.title, m.file, m.use, m.prepares, m.approves, m.sharing]) if (!textSchema.safeParse(v).success) problems.push(`template ${id}: text missing`);
    for (const d of m.deadlines) if (!Object.hasOwn(deadlines, d)) problems.push(`template ${id}: unknown deadline ${d}`);
    const text = { pt: plainText(m.title.pt, contentOf(id, 'pt')), en: plainText(m.title.en, contentOf(id, 'en')) };
    const fields = (s: string) => (s.match(/\[[^\]\n]+\]/g) ?? []).length;
    if (fields(text.pt) !== fields(text.en)) problems.push(`template ${id}: ${fields(text.pt)} fields in Portuguese, ${fields(text.en)} in English`);
    if (id !== 'staff-guidance' && fields(text.pt) < 5) problems.push(`template ${id}: too few fields to fill in`);
    const boxes = (s: string) => (s.match(/☐/g) ?? []).length;
    if (boxes(text.pt) !== boxes(text.en)) problems.push(`template ${id}: the languages have different options`);
    for (const lang of ['pt', 'en'] as const) {
      const all = plainText(m.title[lang], documentOf(id, lang));
      if (looksReal.test(text[lang].replaceAll('hxxps://', ''))) problems.push(`template ${id} ${lang}: text looks like a real address or number`);
      problems.push(...strayDeadlines(all).map((p) => `template ${id} ${lang}: ${p}`));
      if (/undefined|\{[a-z]+\}/.test(all)) problems.push(`template ${id} ${lang}: a field was not replaced`);
    }
  }
  return problems;
}
