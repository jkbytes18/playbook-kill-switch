// Draws the isometric illustrations. One grid, one light and one palette, so that they look like one set.
import { save, token, type Point } from './lib.ts';

type P3 = [number, number, number];
interface Shade { top: string; left: string; right: string }
const teal: Shade = { top: token('accent'), left: '#2B7A74', right: '#1E5A58' };
const steel: Shade = { top: '#6FA3BF', left: '#2C5978', right: '#1F4259' };
const dark: Shade = { top: '#23444D', left: token('surface-raised'), right: '#0D1C21' };
/** Cut off from the rest: no light of its own. */
const off: Shade = { top: '#3A5660', left: '#1F3B43', right: '#162B32' };
const plate: Shade = { top: '#122A31', left: '#0E2026', right: '#0A181C' };
const line = token('line-strong');
const bg = token('bg');

function scene(w: number, h: number, scale: number, origin: Point, stroke: number) {
  const parts: string[] = [];
  const n = (v: number) => String(Math.round(v * 10) / 10);
  const at = ([x, y, z]: P3): Point => [origin[0] + (x - y) * 0.866 * scale, origin[1] + ((x + y) * 0.5 - z) * scale];
  const list = (pts: P3[]) => pts.map((p) => at(p).map(n).join(' ')).join('L');
  const face = (pts: P3[], fill: string, extra = '') => { parts.push(`<path fill="${fill}"${extra} d="M${list(pts)}z"/>`); };
  const path = (pts: P3[], colour: string, width = 1, extra = '') => { parts.push(`<path fill="none" stroke="${colour}" stroke-width="${n(stroke * width)}"${extra} d="M${list(pts)}"/>`); };
  /** Seen from above and in front: the left face looks along y, the right face along x. */
  const box = (x: number, y: number, z: number, a: number, b: number, c: number, s: Shade) => {
    face([[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + c], [x, y + b, z + c]], s.left);
    face([[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + c], [x + a, y, z + c]], s.right);
    face([[x, y, z + c], [x + a, y, z + c], [x + a, y + b, z + c], [x, y + b, z + c]], s.top);
  };
  const ellipse = (x: number, y: number, z: number, r: number, attrs: string) => {
    const [cx, cy] = at([x, y, z]);
    parts.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 1.2247 * scale)}" ry="${n(r * 0.7071 * scale)}" ${attrs}/>`);
  };
  const ring = (r: number, opacity: number, x = 0, y = 0, extra = '') => { ellipse(x, y, 0, r, `fill="none" stroke="${line}" stroke-width="${n(stroke)}" opacity="${opacity}"${extra}`); };
  const disc = (x: number, y: number, z: number, r: number, c: number, s: Shade) => {
    const [cx, cy] = at([x, y, z]);
    const [rx, ry, d] = [r * 1.2247 * scale, r * 0.7071 * scale, c * scale];
    parts.push(`<path fill="${s.left}" d="M${n(cx - rx)} ${n(cy - d)}v${n(d)}a${n(rx)} ${n(ry)} 0 0 0 ${n(rx * 2)} 0v${n(-d)}z"/>`);
    ellipse(x, y, z + c, r, `fill="${s.top}"`);
  };
  const save_ = (name: string, limit: number) => { save(name, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${parts.join('')}</svg>\n`, limit); };

  // The objects
  const server = (x: number, y: number, s: Shade, units = 3) => {
    box(x - 0.55, y - 0.55, 0, 1.1, 1.1, 0.12, plate);
    for (let i = 0; i < units; i++) {
      const z = 0.12 + i * 0.5;
      box(x - 0.45, y - 0.45, z, 0.9, 0.9, 0.42, s);
      path([[x - 0.32, y + 0.45, z + 0.21], [x + 0.08, y + 0.45, z + 0.21]], bg, 1.6);
      path([[x + 0.28, y + 0.45, z + 0.21], [x + 0.3, y + 0.45, z + 0.21]], s === dark ? line : token('text'), 2);
    }
  };
  const bank = (x: number, y: number, s: Shade, columns = 4) => {
    box(x - 0.85, y - 0.65, 0, 1.7, 1.3, 0.12, plate);
    box(x - 0.75, y - 0.55, 0.12, 1.5, 1.1, 0.12, s);
    box(x - 0.6, y - 0.42, 0.24, 1.2, 0.7, 0.75, dark);
    for (let i = 0; i < columns; i++) box(x - 0.62 + (i * 1.08) / (columns - 1), y + 0.28, 0.24, 0.16, 0.16, 0.75, s);
    box(x - 0.72, y - 0.5, 0.99, 1.44, 1, 0.12, s);
    // The roof: a triangle in front and one long slope to the right.
    const [f, k, z] = [y + 0.5, y - 0.5, 1.11];
    face([[x + 0.72, f, z], [x + 0.72, k, z], [x, k, z + 0.42], [x, f, z + 0.42]], s.right);
    face([[x - 0.72, f, z], [x + 0.72, f, z], [x, f, z + 0.42]], s.left);
    path([[x - 0.72, f, z], [x, f, z + 0.42], [x, k, z + 0.42]], s.top, 1.2);
  };
  const phone = (x: number, y: number, s: Shade) => {
    box(x - 0.55, y - 0.4, 0, 1.1, 0.8, 0.12, plate);
    box(x - 0.38, y - 0.08, 0.12, 0.76, 0.16, 1.4, s);
    face([[x - 0.3, y + 0.08, 0.28], [x + 0.3, y + 0.08, 0.28], [x + 0.3, y + 0.08, 1.38], [x - 0.3, y + 0.08, 1.38]], bg);
    path([[x - 0.18, y + 0.08, 1.1], [x + 0.18, y + 0.08, 1.1]], s.top, 1.6);
    path([[x - 0.18, y + 0.08, 0.88], [x + 0.04, y + 0.08, 0.88]], s.top, 1.6);
  };
  /** Runs along the grid, then turns once, with a joint at the end. */
  const link = (from: Point, to: Point, colour = line, extra = '') => {
    path([[from[0], from[1], 0], [to[0], from[1], 0], [to[0], to[1], 0]], colour, 1.4, extra);
  };
  /** A shield standing up and facing left, with the power sign on it. */
  const shield = (y: number, z: number, k: number, depth: number) => {
    const half: Point[] = [[0, 1.12], [0.2, 1.02], [0.45, 0.95], [0.74, 0.92], [0.75, 0.55], [0.68, 0.15], [0.52, -0.2], [0.28, -0.5], [0, -0.7]];
    const outline = [...half, ...half.slice(1, -1).reverse().map(([u, v]): Point => [-u, v])];
    const on = (pts: Point[], yy: number): P3[] => pts.map(([u, v]) => [u * k, yy, z + v * k]);
    const [front, back] = [on(outline, y + depth), on(outline, y)];
    // The edge, lit from above: each strip takes the shade of the way it looks.
    outline.forEach((p, i) => {
      const j = (i + 1) % outline.length;
      const q = outline[j] ?? p;
      const [f1, f2, b1, b2] = [front[i], front[j], back[i], back[j]];
      if (!f1 || !f2 || !b1 || !b2) return;
      const [nx, nz] = [-(q[1] - p[1]), q[0] - p[0]];
      if (nx + nz <= 0) return;
      face([f1, f2, b2, b1], nz > Math.abs(nx) * 0.8 ? teal.top : teal.right);
    });
    face(front, teal.left);
    const inner = on(outline.map(([u, v]) => [u * 0.84, 0.18 + (v - 0.18) * 0.84]), y + depth);
    parts.push(`<path fill="none" stroke="${teal.top}" stroke-width="${n(stroke * 1.2)}" d="M${list(inner)}z"/>`);
    const arc = Array.from({ length: 25 }, (_, i): Point => { const a = ((42 + (276 * i) / 24) * Math.PI) / 180; return [Math.sin(a) * 0.36, 0.2 + Math.cos(a) * 0.36]; });
    path(on(arc, y + depth), token('text'), 4);
    path(on([[0, 0.72], [0, 0.24]], y + depth), token('text'), 4);
  };
  return { box, ring, disc, server, bank, phone, link, shield, path, ellipse, save: save_ };
}

// Response: the switch in the middle, with what it protects around it
{
  const s = scene(1000, 800, 92, [500, 400], 2);
  for (const [r, o] of [[4.1, 0.25], [3.2, 0.4], [2.3, 0.6]] as const) s.ring(r, o);
  for (const [x, y] of [[-3.2, -0.2], [-0.3, -3.2], [2.9, -0.7], [-0.7, 2.9], [2.7, 2.5]] as const) s.link([0, 0], [x, y]);
  s.server(-0.3, -3.2, steel);
  s.bank(-3.2, -0.2, steel);
  s.disc(0, 0, 0, 1.45, 0.16, plate);
  s.disc(0, 0, 0.16, 1.1, 0.14, dark);
  s.shield(-0.12, 1.25, 1.32, 0.34);
  s.phone(2.9, -0.7, teal);
  s.server(-0.7, 2.9, teal, 2);
  s.bank(2.7, 2.5, teal);
  s.save('illustration-response.svg', 60);
}
{
  const s = scene(640, 640, 86, [320, 300], 3.2);
  s.ring(2.6, 0.5);
  s.ring(1.8, 0.7);
  for (const [x, y] of [[-1.4, 1.5], [1.6, -1.4], [1.9, 1.9]] as const) s.link([0, 0], [x, y]);
  s.disc(0, 0, 0, 1.2, 0.16, plate);
  s.disc(0, 0, 0.16, 0.9, 0.14, dark);
  s.shield(-0.12, 1.3, 1.3, 0.34);
  s.server(-1.4, 1.5, steel, 2);
  s.phone(1.6, -1.4, teal);
  s.bank(1.9, 1.9, teal, 3);
  s.save('illustration-response-mobile.svg', 25);
}

// Network: connected institutions, and one that has been cut off
{
  const s = scene(1000, 800, 92, [500, 400], 2);
  s.ring(4.1, 0.25); s.ring(2.6, 0.4);
  const cut = (at: number) => { s.path([[at, -0.28, 0], [at, 0.28, 0]], token('text'), 2.4); };
  for (const [x, y] of [[-0.2, -3.1], [-3.1, -0.2], [-1.3, 2.9]] as const) s.link([0, 0], [x, y], teal.left);
  s.link([-3.1, -0.2], [-1.3, 2.9], line, ' opacity=".6"'); s.link([-0.2, -3.1], [-3.1, -0.2], line, ' opacity=".6"');
  // The cut: the line stops, and the isolated one stands in its own broken ring.
  s.path([[0, 0, 0], [1.15, 0, 0]], teal.left, 1.4);
  s.path([[1.5, 0, 0], [4.2, 0, 0], [4.2, 1.9, 0]], off.top, 1.4, ' stroke-dasharray="7 9"');
  cut(1.15); cut(1.5);
  s.ring(1.45, 1, 4.2, 1.9, ' stroke-dasharray="9 9"');
  s.bank(-0.2, -3.1, steel);
  s.bank(-3.1, -0.2, teal);
  s.server(0, 0, teal);
  s.bank(-1.3, 2.9, steel);
  s.bank(4.2, 1.9, off);
  s.save('illustration-network.svg', 60);
}
{
  const s = scene(640, 640, 84, [310, 270], 3.2);
  s.link([0, 0], [-0.3, -2.2], teal.left); s.link([0, 0], [-2.2, 0.3], teal.left);
  s.path([[0, 0, 0], [1.05, 0, 0]], teal.left, 1.4);
  for (const at of [1.05, 1.42]) s.path([[at, -0.28, 0], [at, 0.28, 0]], token('text'), 2);
  s.ring(1.4, 1, 3.1, 2.5, ' stroke-dasharray="13 12"');
  s.bank(-0.3, -2.2, steel, 3);
  s.bank(-2.2, 0.3, teal, 3);
  s.server(0, 0, teal, 2);
  s.bank(3.1, 2.5, off, 3);
  s.save('illustration-network-mobile.svg', 25);
}
