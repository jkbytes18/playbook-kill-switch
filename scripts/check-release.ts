// Last step of the gate: things that are acceptable during development but never in a release.
import { execFileSync } from 'node:child_process';
import { pendingCards } from '../src/data/cards.ts';
import { pageIds, routes } from '../src/data/routes.ts';
import { site } from '../src/data/site.ts';
import { report, root } from './lib/files.ts';

const problems = pageIds
  .filter((id) => (routes[id].status as string) !== 'ready')
  .map((id) => `unfinished page (${routes[id].status}): ${routes[id].pt}`);
problems.push(...pendingCards.map((id) => `shutdown card still to be written: ${id}`));
if (site.origin.endsWith('.invalid')) problems.push('the public address in src/data/site.ts is still a placeholder');
if (execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim()) problems.push('there are uncommitted changes');
report('Release readiness', problems);
