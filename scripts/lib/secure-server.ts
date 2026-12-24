import { readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { root } from './files.ts';

interface HeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}
const config = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as { cleanUrls: boolean; headers: HeaderRule[] };

/** Only plain groups are supported. Anything else must fail loudly, or the tests would prove nothing. */
const rules = config.headers.map(({ source, headers }) => {
  if (/:[A-Za-z]/.test(source)) throw new Error(`Unsupported pattern in vercel.json: ${source}`);
  return { pattern: new RegExp(`^${source}$`), headers };
});

export const headersFor = (path: string): [string, string][] =>
  rules.filter((r) => r.pattern.test(path)).flatMap((r) => r.headers.map((h): [string, string] => [h.key, h.value]));

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.avif': 'image/avif', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8',
};

/**
 * WebKit applies upgrade-insecure-requests to localhost too, and this server has no HTTPS.
 * For WebKit tests only, that one directive is left out. The published policy keeps it.
 */
export const withoutUpgrade = (value: string): string => value.replace(/;\s*upgrade-insecure-requests/, '');

/** Serves the build with the headers and clean addresses the host will use. */
export function createSecureServer({ dist = join(root, 'dist'), forWebKit = false } = {}): Server {
  const base = resolve(dist);
  const isFile = (f: string) => (f === base || f.startsWith(base + sep)) && !!statSync(f, { throwIfNoEntry: false })?.isFile();
  return createServer((req, res) => {
    const send = (status: number, file?: string, extra: Record<string, string> = {}) => {
      for (const [k, v] of headersFor(rawPath)) res.setHeader(k, forWebKit ? withoutUpgrade(v) : v);
      for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
      if (file) res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
      let body = file && req.method !== 'HEAD' ? readFileSync(file) : undefined;
      // Text is compressed, as on the host. Without this, speed tests would measure files several times too large.
      if (body && file && /\.(?:html|css|js|json|svg|txt)$/.test(file) && /\bbr\b/.test(req.headers['accept-encoding'] ?? '')) {
        body = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } });
        res.setHeader('Content-Encoding', 'br');
      }
      res.writeHead(status).end(body);
    };
    const rawPath = (req.url ?? '/').split('?')[0] ?? '/';
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, undefined, { Allow: 'GET, HEAD' });
    let path: string;
    try {
      path = decodeURIComponent(rawPath);
    } catch {
      return send(400);
    }
    if (path.includes('\0') || path.startsWith('//')) return send(400);
    if (config.cleanUrls && path.endsWith('.html') && isFile(join(base, path))) {
      return send(308, undefined, { Location: rawPath.replace(/(?:index)?\.html$/, '') });
    }
    const clean = path.replace(/\/$/, '');
    const file = [path, `${clean}.html`, `${clean}/index.html`].map((p) => join(base, p)).find(isFile);
    return file ? send(200, file) : send(404, join(base, '404.html'));
  });
}
