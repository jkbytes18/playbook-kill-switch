import { coreProperties, escape, head, pkg, rel, zip } from './package.ts';

/**
 * A small .xlsx writer. It runs only at build time and writes only what is listed here:
 * no macros, formulas, outside links, hidden sheets or author data (SEC-1, TEC-5).
 * The same input always gives the same bytes, so the published hash can be checked.
 */
export interface Column {
  header: string;
  width: number;
  /** Shown when a cell in this column is selected. */
  prompt?: string;
  options?: string[];
}
export interface Sheet {
  name: string;
  columns: Column[];
  rows: string[][];
  /** Number of blank rows that get prompts and dropdowns. */
  inputRows?: number;
}

export function columnName(index: number): string {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

function sheetXml(sheet: Sheet): string {
  const row = (cells: string[], number: number, style: number) =>
    `<row r="${number}">${cells.map((c, i) => (c ? `<c r="${columnName(i)}${number}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escape(c)}</t></is></c>` : '')).join('')}</row>`;
  const last = (sheet.inputRows ?? 0) + 1;
  const validations = sheet.inputRows
    ? sheet.columns.flatMap((c, i) => {
        if (!c.prompt && !c.options) return [];
        const list = c.options?.join(',');
        // Limits of the file format
        if (list && (list.length > 255 || c.options?.some((o) => o.includes(',')))) throw new Error(`Dropdown not possible: ${c.header}`);
        const prompt = c.prompt ? ` showInputMessage="1" promptTitle="${escape(c.header.slice(0, 32))}" prompt="${escape(c.prompt.slice(0, 255))}"` : '';
        const range = `sqref="${columnName(i)}2:${columnName(i)}${last}"`;
        return list
          ? [`<dataValidation type="list" allowBlank="1" showErrorMessage="1"${prompt} ${range}><formula1>"${escape(list)}"</formula1></dataValidation>`]
          : [`<dataValidation allowBlank="1"${prompt} ${range}/>`];
      })
    : [];
  return `${head}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `<cols>${sheet.columns.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width}" style="2" customWidth="1"/>`).join('')}</cols>`
    + `<sheetData>${[row(sheet.columns.map((c) => c.header), 1, 1), ...sheet.rows.map((r, i) => row(r, i + 2, 2))].join('')}</sheetData>`
    + (validations.length ? `<dataValidations count="${validations.length}">${validations.join('')}</dataValidations>` : '')
    + '</worksheet>';
}

const styles = `${head}<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>`
  + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF14211C"/><bgColor indexed="64"/></patternFill></fill></fills>'
  + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  + '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
  + '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'
  // Text format, so that Excel never turns what people type into a formula or a date
  + '<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>';

export function workbook(title: string, sheets: Sheet[], date: string): Buffer {
  const part = (n: number) => `worksheets/sheet${n + 1}.xml`;
  const sheetType = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    ['[Content_Types].xml', `${head}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${sheetType}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${sheetType}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/${part(i)}" ContentType="${sheetType}.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="${pkg}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml', coreProperties(title, date)],
    ['xl/workbook.xml', `${head}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${escape(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="${pkg}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="${part(i)}"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', styles],
    ...sheets.map((s, i): [string, string] => [`xl/${part(i)}`, sheetXml(s)]),
  ]);
}
