import { inflateRawSync } from 'node:zlib';

/** Method 0 is stored, 8 is compressed. */
const unpack = (bytes: Buffer, method: number): Buffer => (method === 0 ? bytes : inflateRawSync(bytes));

/** Reads the files inside a .xlsx or .docx from its central directory, as an office program does. */
export function unzip(zip: Buffer): Map<string, string> {
  const files = new Map<string, string>();
  const end = zip.length - 22;
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const nameLength = zip.readUInt16LE(at + 28);
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength);
    const start = zip.readUInt32LE(at + 42);
    const data = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
    files.set(name, unpack(zip.subarray(data, data + zip.readUInt32LE(at + 20)), zip.readUInt16LE(at + 10)).toString('utf8'));
    at += 46 + nameLength;
  }
  return files;
}

/** Everything a scan must see in an office file: names and XML of each part, then its words without tags, one paragraph or cell per line. */
export const officeText = (zip: Buffer): string =>
  [...unzip(zip)].map(([name, xml]) => `${name}\n${xml}\n${xml.replace(/<\/(?:w:p|si|is|c|row)>/g, '\n').replace(/<[^>]*>/g, '')}`).join('\n');
