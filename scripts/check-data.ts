// Validates src/data/ (TEC-4) and the source list.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cards, pendingCards } from '../src/data/cards.ts';
import { channels } from '../src/data/channels.ts';
import { situations } from '../src/data/client-messages.ts';
import { citations } from '../src/data/citations.ts';
import { deadlines } from '../src/data/deadlines.ts';
import { duties } from '../src/data/duties.ts';
import { examples } from '../src/data/examples.ts';
import { calendar, plan, results, scenarios, selfAssessment } from '../src/data/exercises.ts';
import { furtherReading } from '../src/data/further.ts';
import * as governance from '../src/data/governance.ts';
import { glossary } from '../src/data/glossary.ts';
import { groups } from '../src/data/groups.ts';
import { levels, twoPersonCuts } from '../src/data/levels.ts';
import { legalNotifications, notifications, practiceNotifications } from '../src/data/notifications.ts';
import { openPoints } from '../src/data/open-points.ts';
import { endpoints } from '../src/data/registers.ts';
import { incidentFlow, phases, severity, tools } from '../src/data/response.ts';
import { raci, roles } from '../src/data/roles.ts';
import { pageIds, routes } from '../src/data/routes.ts';
import { ownTemplates } from '../src/data/signoff.ts';
import { sources } from '../src/data/sources.ts';
import { stages } from '../src/data/stages.ts';
import { templateIds, templates } from '../src/data/templates/index.ts';
import { threats } from '../src/data/threats.ts';
import { governanceProblems, pairDocuments } from './lib/governance.ts';
import { listFiles, report, root } from './lib/files.ts';
import { writtenDeadlines } from './lib/deadlines.ts';
import { messageProblems } from './lib/messages.ts';
import { mindmapProblems, deadlineProblems, oldNodes } from './lib/mindmaps.ts';
import { pageProblems } from './lib/pages.ts';
import { templateProblems } from './lib/templates.ts';
import { validateData } from './lib/validate.ts';
import { indexMap, maps, mindmaps } from '../src/tools/mindmap/data.ts';

const problems: string[] = [];
const seen = new Set<string>();
for (const id of pageIds) {
  const { pt, en } = routes[id];
  if (!/^\/[a-z0-9/-]*$/.test(pt) || pt.startsWith('/en/')) problems.push(`${id}: bad Portuguese path ${pt}`);
  if (!/^\/en\/[a-z0-9/-]*$/.test(en)) problems.push(`${id}: bad English path ${en}`);
  for (const p of [pt, en]) {
    if (seen.has(p)) problems.push(`path used twice: ${p}`);
    seen.add(p);
  }
}
report('Routes', problems, `${pageIds.length} pages`);

report(
  'Registers, cards and sources',
  validateData({ endpoints, cards, pendingCards, groups, threats, duties, sources, levels, twoPersonCuts, stages, examples, channels, citations, deadlines, notifications: { legal: legalNotifications, practice: practiceNotifications } }),
  `${endpoints.length} endpoints, ${cards.length} cards, ${pendingCards.length} cards pending, ${examples.length} examples, ${Object.keys(sources).length} sources`,
);

report('Client messages', messageProblems(situations), `${situations.length} situations`);
report('Templates', templateProblems(), `${templateIds.length} templates`);

// Pages take legal deadlines from src/data/deadlines.ts, so that none can go out of date (PB-5).
const content = join(root, 'src/content');
report('Deadlines in the text', listFiles(content).flatMap((f) => writtenDeadlines(readFileSync(join(content, f), 'utf8')).map((p) => `${f}: ${p}`)), `${Object.keys(deadlines).length} deadlines`);

report('Glossary, roles, exercises and threats', pageProblems({ glossary, roles, raci: [...raci], scenarios, calendar, plan, selfAssessment, results, openPoints, phases, incidentFlow, severity, tools, furtherReading, threats, cardIds: cards.map((c) => c.id) }),
  `${glossary.length} terms, ${Object.keys(roles).length} roles, ${scenarios.length} scenarios, ${openPoints.length} open points`);

report('Governance model', governanceProblems({ ...governance, roles, raci, sourceIds: Object.keys(sources), documents: pairDocuments(ownTemplates, notifications, templates) }),
  `${governance.legalDuties.length} legal duties, ${governance.escalation.length} escalations, ${governance.segregation.length} segregated pairs`);

const mapProblems = mindmapProblems(mindmaps);
report('Mind maps', mapProblems.length > 0 ? mapProblems : deadlineProblems(mindmaps), `${maps.length} maps, ${maps.reduce((n, m) => n + indexMap(m).items.length, 0)} nodes`);
const old = oldNodes(mindmaps);
if (old.length > 0) console.warn(`Warning: check these map nodes again, last checked more than 60 days ago: ${old.join(', ')}`);
