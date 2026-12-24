// Secrets, neutrality and dependencies (TST-2). Reports places and kinds only, never the matched text or term.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { listFiles, report, root } from './lib/files.ts';
import { parseTerms, secretsIn, termMatchers } from './lib/scan.ts';
import { officeText } from './lib/unzip.ts';

const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 29 });
const termFile = join(root, '.neutrality-terms');
const terms = existsSync(termFile) ? parseTerms(readFileSync(termFile, 'utf8')) : [];
const matchers = termMatchers(terms);
const secrets: string[] = [];
const names: string[] = [];

function scan(where: string, text: string): void {
  text.split('\n').forEach((line, i) => {
    for (const kind of secretsIn(line)) secrets.push(`${where}:${i + 1}: possible ${kind}`);
    matchers.forEach((match, n) => {
      if (match(line)) names.push(`${where}:${i + 1}: term ${n + 1} of the private list`);
    });
  });
}

const tracked = git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter((f) => f && existsSync(join(root, f)));
for (const f of tracked) scan(f, `${f}\n${readFileSync(join(root, f), 'utf8')}`);
const dist = join(root, 'dist');
const built = existsSync(dist) ? listFiles(dist) : [];
for (const f of built.filter((x) => !x.endsWith('.pdf'))) scan(`dist/${f}`, `${f}\n${readFileSync(join(dist, f), 'latin1')}\n${readFileSync(join(dist, f), 'utf8')}`);
// Office files are compressed, so their contents are invisible until opened.
const office = built.filter((f) => /\.(?:docx|xlsx)$/.test(f));
for (const f of office) scan(`dist/${f} (inside)`, officeText(readFileSync(join(dist, f))));
// PDF: file properties, bookmarks and links. Page text is stored as font codes, but it comes from the pages scanned above,
// and the build fails if the two differ.
const pdfs = built.filter((f) => f.endsWith('.pdf'));
for (const f of pdfs) {
  const bytes = readFileSync(join(dist, f));
  const raw = bytes.toString('latin1');
  let outside = '', from = 0;
  const parts = [...raw.matchAll(/(?<!end)stream\r?\n/g)].flatMap((m) => {
    const start = m.index + m[0].length;
    if (start < from) return [];
    try {
      const text = inflateSync(bytes.subarray(start), { finishFlush: 2 }).toString('latin1');
      // Packed bytes can look like a short term by chance. They are read unpacked instead; everything else is read as it is.
      const end = raw.indexOf('endstream', start);
      if (end > start) { outside += raw.slice(from, start); from = end; }
      return [text];
    } catch { return []; }
  });
  scan(`dist/${f}`, `${f}\n${outside}${raw.slice(from)}`);
  if (parts.length === 0) names.push(`dist/${f}: could not be opened`);
  // Strings in UTF-16 have a zero before each letter.
  scan(`dist/${f} (inside)`, parts.join('\n').replaceAll('\0', ''));
}
const commits = git('rev-list', '--all').split('\n').filter(Boolean);
if (commits.length) scan('git history', git('log', '--all', '-p', '--no-color', '--no-ext-diff', '--format=%H%n%an <%ae>%n%cn <%ce>%n%B'));

if (terms.length === 0) names.push('.neutrality-terms is missing or empty, so nothing was checked');
if (built.length === 0) secrets.push('dist/ is missing: run the build first');
if (git('ls-files', '.neutrality-terms').trim()) names.push('.neutrality-terms is tracked by git');
const scope = `${tracked.length} files, ${built.length} built files, ${office.length} office files and ${pdfs.length} PDFs opened, ${commits.length} commits`;
report('Secrets', secrets, scope);
report('Neutrality', names, `${terms.length} terms, ${scope}`);

// Dependencies: licences, origin, install scripts
type Entry = { license?: string; resolved?: string; integrity?: string; hasInstallScript?: boolean };
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8')) as { packages: Record<string, Entry> };
const allowed = /^(?:MIT|ISC|0BSD|BSD-[23]-Clause|Apache-2\.0|MPL-2\.0|BlueOak-1\.0\.0|CC0-1\.0|LGPL-3\.0-or-later|OFL-1\.1)$/;
// Its install script never runs (ignore-scripts) and it is an optional macOS file watcher.
const reviewedScripts = ['node_modules/fsevents'];
const deps: string[] = [];
const entries = Object.entries(lock.packages).filter(([path]) => path);
for (const [path, p] of entries) {
  if (!(p.license ?? '').split(' AND ').every((l) => allowed.test(l))) deps.push(`${path}: licence not reviewed: ${p.license ?? 'none'}`);
  if (!p.resolved?.startsWith('https://registry.npmjs.org/') || !p.integrity) deps.push(`${path}: unexpected origin or no checksum`);
  if (p.hasInstallScript && !reviewedScripts.includes(path)) deps.push(`${path}: has an install script`);
}
const audit = spawnSync('npm', ['audit', '--json'], { cwd: root, encoding: 'utf8' });
try {
  const result = JSON.parse(audit.stdout) as { metadata: { vulnerabilities: { total: number } } };
  if (result.metadata.vulnerabilities.total > 0) deps.push(`npm audit: ${result.metadata.vulnerabilities.total} known vulnerabilities`);
} catch {
  deps.push('npm audit could not run');
}
if (spawnSync('npm', ['audit', 'signatures'], { cwd: root }).status !== 0) deps.push('npm registry signatures could not be verified');
report('Dependencies', deps, `${entries.length} packages`);
