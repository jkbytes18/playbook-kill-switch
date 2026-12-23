/** Compares two interface text objects: same keys, no empty text (LANG-3). */
export function compareStrings(pt: unknown, en: unknown, path = ''): string[] {
  if (typeof pt === 'string' && typeof en === 'string') {
    return [
      ...(pt.trim() ? [] : [`empty Portuguese text: ${path}`]),
      ...(en.trim() ? [] : [`empty English text: ${path}`]),
    ];
  }
  if (Array.isArray(pt) && Array.isArray(en)) return compareStrings({ ...pt }, { ...en }, path);
  if (isRecord(pt) && isRecord(en)) {
    return [...new Set([...Object.keys(pt), ...Object.keys(en)])].flatMap((key) => {
      const at = path ? `${path}.${key}` : key;
      if (!Object.hasOwn(pt, key)) return [`missing in Portuguese: ${at}`];
      if (!Object.hasOwn(en, key)) return [`missing in English: ${at}`];
      return compareStrings(pt[key], en[key], at);
    });
  }
  return [`different kinds of value: ${path}`];
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Compares two lists, such as content file names. */
export function compareLists(what: string, pt: readonly string[], en: readonly string[]): string[] {
  return [
    ...pt.filter((x) => !en.includes(x)).map((x) => `${what} missing in English: ${x}`),
    ...en.filter((x) => !pt.includes(x)).map((x) => `${what} missing in Portuguese: ${x}`),
  ];
}
