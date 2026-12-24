import type { Lang } from '../i18n/index.ts';
import { wordDocument } from '../tools/docx.ts';
import { workbook, type Column, type Sheet } from '../tools/xlsx.ts';
import { fields } from './fields.ts';
import { site } from './site.ts';
import { documentOf, templateIds, templates, words as templateWords, type TemplateId } from './templates/index.ts';
import type { Endpoint } from './types.ts';

export const templateFile = { pt: 'registo-de-interfaces-modelo.xlsx', en: 'interface-register-template.xlsx' } as const satisfies Record<Lang, string>;

const words = {
  pt: {
    title: 'Modelo de registo de interfaces', guide: 'Instruções', external: 'Registo externo', internal: 'Registo interno', topic: 'Tema', text: 'Orientação', field: 'Campo',
    notes: [
      ['Classificação', 'Depois de preenchido, este ficheiro é um mapa para atacantes. Trate-o como TLP:AMBER+STRICT ou mais restrito.'],
      ['Onde guardar', 'Num local com acesso limitado e registado, mais uma cópia cifrada que se possa abrir sem ligação à rede.'],
      ['Nunca escreva', 'Palavras-passe, chaves, códigos ou dados de clientes.'],
      ['Como preencher', 'Uma linha por interface. Seleccione uma célula para ver a ajuda do campo.'],
      ['Regra principal', 'Se uma interface não está no registo, a equipa não a consegue isolar rapidamente.'],
      ['Validação', 'As equipas jurídica e de conformidade devem validar o conteúdo antes de o adoptar.'],
      ['Origem', 'Recurso independente. Não é um documento oficial. Licença CC BY 4.0.'],
    ],
  },
  en: {
    title: 'Interface register template', guide: 'Instructions', external: 'External register', internal: 'Internal register', topic: 'Topic', text: 'Guidance', field: 'Field',
    notes: [
      ['Classification', 'Once completed, this file is a map for attackers. Treat it as TLP:AMBER+STRICT or stricter.'],
      ['Where to keep it', 'In a place with limited and logged access, plus an encrypted copy that opens without the network.'],
      ['Never write', 'Passwords, keys, codes or client data.'],
      ['How to fill it in', 'One row per endpoint. Select a cell to see the help for that field.'],
      ['Main rule', 'If an endpoint is not in the register, the team cannot shut it down quickly.'],
      ['Validation', 'The legal and compliance teams must validate the content before adopting it.'],
      ['Origin', 'Independent resource. Not an official document. Licence CC BY 4.0.'],
    ],
  },
} as const;

/** The blank register templates (REG-7), built from the same field list as the pages. */
export function template(lang: Lang): Buffer {
  const w = words[lang];
  // The sheet itself says which register it is.
  const keys = (Object.keys(fields) as (keyof Endpoint)[]).filter((k) => k !== 'register');
  const columns = keys.map((k): Column => {
    const { label, help, options } = fields[k];
    return { header: label[lang], prompt: help[lang], width: options ? 18 : 28, ...(options && { options: options.map((o) => o[lang]) }) };
  });
  const register = (name: string): Sheet => ({ name, columns, rows: [], inputRows: 500 });
  const guide: Sheet = {
    name: w.guide,
    columns: [{ header: w.topic, width: 32 }, { header: w.text, width: 100 }],
    rows: [...w.notes.map((n) => [...n]), ...keys.map((k) => [`${w.field}: ${fields[k].label[lang]}`, fields[k].help[lang]])],
  };
  return workbook(w.title, [guide, register(w.external), register(w.internal)], site.reviewed);
}

/** One Word template (PB-6). */
export const wordTemplate = (id: TemplateId, lang: Lang): Buffer =>
  wordDocument(templates[id].title[lang], documentOf(id, lang), templateWords[lang].footer, lang, site.reviewed);

export interface Download {
  file: string;
  lang: Lang;
  content: () => Buffer;
}
/** Every file offered for download. The build rejects any other (SEC-1). */
export const downloads: Download[] = (['pt', 'en'] as const).flatMap((lang) => [
  { file: templateFile[lang], lang, content: () => template(lang) },
  ...templateIds.map((id) => ({ file: templates[id].file[lang], lang, content: () => wordTemplate(id, lang) })),
]);
