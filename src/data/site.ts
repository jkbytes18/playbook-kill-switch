import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const site = {
  /**
   * Public address, used for canonical and hreflang links.
   * Placeholder until the hosting project exists (milestone 8); the release check blocks it.
   */
  origin: 'https://playbook-kill-switch.invalid',
  version: '0.1.0',
  reviewed: '2026-12-23',
  /**
   * Keeps a copy of the site on the reader's device (NAV-6). To switch it off everywhere, set this to false and publish:
   * the next visit deletes the copy and removes the service worker (SEC-4).
   */
  offline: true,
} as const;

/** Changes whenever a source file changes, so that an open page can tell if a newer version exists. Not used in the browser. */
export const build = (() => {
  const hash = createHash('sha256');
  const src = join(process.cwd(), 'src');
  for (const f of readdirSync(src, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => join(e.parentPath, e.name)).sort()) {
    hash.update(f.slice(src.length)).update(readFileSync(f));
  }
  return hash.digest('hex').slice(0, 16);
})();
