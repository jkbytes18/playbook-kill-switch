// Removes generated folders only, so that the gate starts from nothing.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/files.ts';

for (const dir of ['dist', '.astro', 'node_modules', 'test-results', 'playwright-report']) {
  // Editors may write here meanwhile, so a folder that is not empty yet is tried again.
  rmSync(join(root, dir), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
