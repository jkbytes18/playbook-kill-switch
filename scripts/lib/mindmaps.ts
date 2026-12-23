import { externalDomains } from '../../src/data/external-domains.ts';
import { deadlines, type DeadlineId } from '../../src/data/deadlines.ts';
import { routes } from '../../src/data/routes.ts';
import { statusIds, type MapNode, type MindMaps, type Text } from '../../src/tools/mindmap/data.ts';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is Text => isObject(v) && Object.keys(v).sort().join() === 'en,pt' && [v['pt'], v['en']].every((s) => typeof s === 'string' && s.trim() !== '');
const isDate = (v: unknown): boolean => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v).toISOString().startsWith(v);
const allowed = ['id', 'label', 'description', 'status', 'page', 'links', 'lastChecked', 'children'];
const paths = Object.values(routes).map((r) => r.pt as string);

/** Checks src/data/mindmaps.json before every build (MAP-34). */
export function mindmapProblems(data: unknown, today = new Date()): string[] {
  const problems: string[] = [];
  if (!isObject(data) || !isObject(data['statuses']) || !Array.isArray(data['maps'])) return ['mind maps: not the expected shape'];
  for (const s of statusIds) if (!isText(data['statuses'][s])) problems.push(`status ${s}: name missing`);
  if (Object.keys(data['statuses']).length !== statusIds.length) problems.push('statuses: unknown status');
  if (!isDate(data['lastChecked'])) problems.push('mind maps: lastChecked is not a date');
  const seen = new Set<string>(), slugs = new Set<string>();

  const check = (node: unknown, level: number, where: string): void => {
    if (!isObject(node) || typeof node['id'] !== 'string') { problems.push(`${where}: a node without an id`); return; }
    const id = node['id'];
    // The id appears in addresses, so it may only have simple characters.
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) problems.push(`${id}: bad id`);
    if (seen.has(id)) problems.push(`${id}: id used twice`);
    seen.add(id);
    for (const k of Object.keys(node)) if (!allowed.includes(k)) problems.push(`${id}: unknown field ${k}`);
    if (level > 6) problems.push(`${id}: deeper than the six levels that have a style`);
    if (!isText(node['label'])) problems.push(`${id}: label missing in a language`);
    if ('description' in node ? !isText(node['description']) : level <= 3) problems.push(`${id}: description missing`);
    if ('status' in node && !statusIds.includes(node['status'] as never)) problems.push(`${id}: unknown status`);
    if ('status' in node && !isDate(node['lastChecked'])) problems.push(`${id}: a status needs the date it was checked`);
    if ('lastChecked' in node && (!isDate(node['lastChecked']) || new Date(String(node['lastChecked'])) > today)) problems.push(`${id}: bad date`);
    if ('page' in node && !paths.includes(String(node['page']))) problems.push(`${id}: no such page ${String(node['page'])}`);
    if ('links' in node) {
      if (!Array.isArray(node['links']) || node['links'].length === 0) problems.push(`${id}: links must be a list with something in it`);
      else for (const l of node['links'] as unknown[]) {
        const url = isObject(l) && typeof l['url'] === 'string' && URL.canParse(l['url']) ? new URL(l['url']) : null;
        if (!isObject(l) || !isText(l['label']) || typeof l['official'] !== 'boolean') problems.push(`${id}: a link needs a label in both languages and official true or false`);
        if (!url || url.protocol !== 'https:' || url.username || url.password) problems.push(`${id}: bad link`);
        else if (!externalDomains.includes(url.hostname)) problems.push(`${id}: outside address not allowed: ${url.hostname}`);
        else if (isObject(l) && l['official'] === true && !/(?:\.gov\.mz|(?:^|\.)bancomoc\.mz|^ncsirt\.mz)$/.test(url.hostname)) problems.push(`${id}: ${url.hostname} is not an official site`);
      }
    }
    if (!Array.isArray(node['children'])) problems.push(`${id}: children missing`);
    else for (const c of node['children']) check(c, level + 1, id);
  };
  const orders = new Set<unknown>();
  for (const m of data['maps'] as unknown[]) {
    if (!isObject(m) || typeof m['id'] !== 'string' || !isText(m['slug']) || !isText(m['button']) || typeof m['order'] !== 'number') { problems.push('a map without id, slug, button or order'); continue; }
    if (orders.has(m['order'])) problems.push(`${m['id']}: order used twice`);
    orders.add(m['order']);
    for (const s of new Set([m['slug'].pt, m['slug'].en])) {
      if (!/^[a-z0-9-]+$/.test(s) || slugs.has(s)) problems.push(`${m['id']}: bad or repeated address ${s}`);
      slugs.add(s);
    }
    check(m['root'], 1, m['id']);
  }
  return problems;
}

/** Nodes that state a legal deadline, and the entry in deadlines.ts that each must repeat (MAP-40). */
export const deadlineNodes: Record<string, DeadlineId> = {
  'inc-pag1': 'outage-preliminary', 'inc-pag2': 'outage-interim', 'inc-reg1': 'incident-preliminary', 'inc-reg2': 'incident-interim', 'inc-reg3': 'incident-final',
};
/** The incident map may never disagree with /notificacoes and /emergencia, which take their deadlines from deadlines.ts. */
export function deadlineProblems(data: MindMaps): string[] {
  const problems: string[] = [], found = new Set<string>();
  const amount = { pt: /Prazo: ([^,.]+)/, en: /Deadline: ([^,.]+)/ };
  const walk = (n: MapNode): void => {
    const id = deadlineNodes[n.id];
    for (const lang of ['pt', 'en'] as const) {
      const said = amount[lang].exec(n.description?.[lang] ?? '')?.[1];
      if (id && said !== deadlines[id].limit[lang]) problems.push(`${n.id}: says "${said ?? 'nothing'}", but deadlines.ts says "${deadlines[id].limit[lang]}"`);
      if (!id && said) problems.push(`${n.id}: gives a deadline that is not tied to deadlines.ts`);
    }
    if (id) found.add(n.id);
    n.children.forEach(walk);
  };
  data.maps.forEach((m) => { walk(m.root); });
  for (const id of Object.keys(deadlineNodes)) if (!found.has(id)) problems.push(`${id}: missing from the incident map`);
  return problems;
}

/** Nodes with a status last checked more than 60 days ago (MAP-39). A warning, not an error. */
export function oldNodes(data: MindMaps, today = new Date()): string[] {
  const old: string[] = [];
  const walk = (n: MapNode): void => {
    if (n.status && n.lastChecked && today.getTime() - new Date(n.lastChecked).getTime() > 60 * 86_400_000) old.push(`${n.id} (${n.lastChecked})`);
    n.children.forEach(walk);
  };
  data.maps.forEach((m) => { walk(m.root); });
  return old;
}
