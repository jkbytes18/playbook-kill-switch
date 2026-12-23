import { coreProperties, escape, head, pkg, rel, zip } from './package.ts';

/**
 * A small .docx writer. It runs only at build time and writes only what is listed here:
 * no macros, fields, outside links, comments, tracked changes or author data (SEC-1, TEC-5).
 * The same input always gives the same bytes, so the published hash can be checked.
 */
export type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'subheading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'numbered'; items: string[] }
  | { kind: 'checks'; items: string[] }
  | { kind: 'fields'; rows: [label: string, value: string][] };

const main = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const type = 'application/vnd.openxmlformats-officedocument.wordprocessingml';

/** Text runs. Every [CAMPO] is highlighted, so that none is left unfilled by accident. */
const runs = (text: string, bold = false): string =>
  text.split(/(\[[^\]\n]+\])/).filter(Boolean).map((part) => {
    const field = /^\[[^\]\n]+\]$/.test(part);
    const style = `${bold ? '<w:b/>' : ''}${field ? '<w:shd w:val="clear" w:color="auto" w:fill="FAF1CF"/>' : ''}`;
    const lines = part.split('\n').map((l) => `<w:t xml:space="preserve">${escape(l)}</w:t>`).join('<w:br/>');
    return `<w:r>${style ? `<w:rPr>${style}</w:rPr>` : ''}${lines}</w:r>`;
  }).join('');

const paragraph = (text: string, properties = '', bold = false): string =>
  `<w:p>${properties ? `<w:pPr>${properties}</w:pPr>` : ''}${runs(text, bold)}</w:p>`;
const style = (id: string) => `<w:pStyle w:val="${id}"/>`;

const table = (rows: [string, string][]): string =>
  '<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders>'
  + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((b) => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="728378"/>`).join('')
  + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>'
  + '<w:tblGrid><w:gridCol w:w="3200"/><w:gridCol w:w="6438"/></w:tblGrid>'
  + rows.map(([label, value]) => '<w:tr><w:trPr><w:cantSplit/></w:trPr>'
    + `<w:tc><w:tcPr><w:tcW w:w="3200" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="EDF2EF"/></w:tcPr>${paragraph(label, style('Cell'), true)}</w:tc>`
    + `<w:tc><w:tcPr><w:tcW w:w="6438" w:type="dxa"/></w:tcPr>${value.split('\n').map((l) => paragraph(l, style('Cell'))).join('')}</w:tc></w:tr>`).join('')
  // Word needs a paragraph between two tables.
  + `</w:tbl>${paragraph('', style('Cell'))}`;

const list = (items: string[], id: number) => items.map((i) => paragraph(i, `${style('ListParagraph')}<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`)).join('');

const level = (id: number, format: string, text: string) =>
  `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="425" w:hanging="425"/></w:pPr></w:lvl></w:abstractNum>`;

const styleXml = (id: string, name: string, paragraphProperties: string, runProperties: string, next = 'Normal') =>
  `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="${next}"/><w:qFormat/><w:pPr>${paragraphProperties}</w:pPr><w:rPr>${runProperties}</w:rPr></w:style>`;

const styles = (lang: string) =>
  `${head}<w:styles xmlns:w="${main}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="${lang}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
  + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
  + styleXml('Title', 'Title', '<w:spacing w:after="160"/>', '<w:b/><w:color w:val="14211C"/><w:sz w:val="36"/>')
  + styleXml('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/>', '<w:b/><w:color w:val="14211C"/><w:sz w:val="27"/>')
  + styleXml('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="180" w:after="80"/><w:outlineLvl w:val="1"/>', '<w:b/><w:sz w:val="23"/>')
  + styleXml('ListParagraph', 'List Paragraph', '<w:spacing w:after="60"/>', '', 'ListParagraph')
  + styleXml('Cell', 'Cell', '<w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="20"/>', 'Cell')
  + styleXml('Footer', 'footer', '<w:spacing w:after="0"/>', '<w:color w:val="54655C"/><w:sz w:val="16"/>', 'Footer')
  + '</w:styles>';

export function wordDocument(title: string, blocks: Block[], footer: string, lang: 'pt' | 'en', date: string): Buffer {
  let numbered = 0;
  const body = blocks.map((b) => {
    switch (b.kind) {
      case 'heading': return paragraph(b.text, style('Heading1'));
      case 'subheading': return paragraph(b.text, style('Heading2'));
      case 'text': return paragraph(b.text);
      case 'list': return list(b.items, 1);
      case 'checks': return list(b.items, 2);
      // Each numbered list starts again at 1.
      case 'numbered': return list(b.items, 3 + numbered++);
      case 'fields': return table(b.rows);
    }
  }).join('');
  const starts = Array.from({ length: numbered }, (_, i) => `<w:num w:numId="${3 + i}"><w:abstractNumId w:val="2"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join('');
  const part = (name: string, kind: string) => `<Override PartName="/word/${name}.xml" ContentType="${type}.${kind}+xml"/>`;
  return zip([
    ['[Content_Types].xml', `${head}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${part('document', 'document.main')}${part('styles', 'styles')}${part('numbering', 'numbering')}${part('footer1', 'footer')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="${pkg}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml', coreProperties(title, date)],
    ['word/document.xml', `${head}<w:document xmlns:w="${main}" xmlns:r="${rel}"><w:body>${paragraph(title, style('Title'))}${body}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/_rels/document.xml.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}/numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${rel}/footer" Target="footer1.xml"/></Relationships>`],
    ['word/styles.xml', styles(lang === 'pt' ? 'pt-PT' : 'en-GB')],
    ['word/numbering.xml', `${head}<w:numbering xmlns:w="${main}">${level(0, 'bullet', '•')}${level(1, 'bullet', '☐')}${level(2, 'decimal', '%1.')}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>${starts}</w:numbering>`],
    ['word/footer1.xml', `${head}<w:ftr xmlns:w="${main}">${paragraph(footer, style('Footer'))}</w:ftr>`],
  ]);
}

/** The same content as plain text, for copying. */
export const plainText = (title: string, blocks: Block[]): string =>
  [title.toUpperCase(), ...blocks.map((b) => {
    switch (b.kind) {
      case 'heading': return `\n${b.text.toUpperCase()}`;
      case 'subheading': return `\n${b.text}`;
      case 'text': return b.text;
      case 'list': return b.items.map((i) => `- ${i}`).join('\n');
      case 'checks': return b.items.map((i) => `☐ ${i}`).join('\n');
      case 'numbered': return b.items.map((i, n) => `${n + 1}. ${i}`).join('\n');
      case 'fields': return b.rows.map(([l, v]) => (v.includes('\n') ? `${l}:\n${v}` : `${l}: ${v}`)).join('\n');
    }
  })].join('\n').replace(/\n{3,}/g, '\n\n');
