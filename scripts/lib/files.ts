import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));

/** Files under a folder, as sorted paths with forward slashes, relative to that folder. */
export function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).split(sep).join('/'))
    .sort();
}

/** Prints the result and ends with an error code if anything was found. */
export function report(name: string, problems: readonly string[], detail = ''): void {
  if (problems.length > 0) {
    console.error(`${name}: FAILED`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exitCode = 1;
  } else {
    console.log(`${name}: passed${detail && ` (${detail})`}`);
  }
}
