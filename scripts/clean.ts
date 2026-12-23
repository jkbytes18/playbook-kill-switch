// Removes generated folders only, so that the gate starts from nothing.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/files.ts';

for (const dir of ['dist', '.astro', 'node_modules', 'test-results', 'playwright-report']) {
  rmSync(join(root, dir), { recursive: true, force: true });
}
