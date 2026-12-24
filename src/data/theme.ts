import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The page colour, read from the one place that defines it, for the browser's own bars. Build time only. */
export const themeColor = (() => {
  const value = /--bg: (#[0-9A-F]{6});/.exec(readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8'))?.[1];
  if (!value) throw new Error('tokens.css has no --bg');
  return value;
})();
