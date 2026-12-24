// Shared by the artwork scripts: a fixed random source, colours read from the design tokens, and curve writing.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../lib/files.ts';

export const out = join(root, 'public/brand');
mkdirSync(out, { recursive: true });

export const save = (name: string, body: string, limitKb: number): void => {
  const kb = Buffer.byteLength(body) / 1024;
  if (kb > limitKb) throw new Error(`${name}: ${kb.toFixed(1)} KB, limit ${limitKb}`);
  writeFileSync(join(out, name), body);
  console.log(`${name}: ${kb.toFixed(1)} KB`);
};

const css = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8').split('@media')[0] ?? '';
export const token = (name: string): string => {
  const value = new RegExp(`--${name}: (#[0-9A-F]{6});`).exec(css)?.[1];
  if (!value) throw new Error(`No token --${name}`);
  return value;
};

/** The same numbers on every run. */
export function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export type Point = [number, number];
const r = (n: number): string => String(Math.round(n));

/** A smooth curve through the points, written with relative whole numbers to stay small. */
export function smooth(p: Point[]): string {
  const at = (i: number): Point => p[Math.max(0, Math.min(p.length - 1, i))] ?? [0, 0];
  let [x, y] = at(0).map(Math.round) as Point;
  let d = `M${x} ${y}c`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const nums = [b[0] + (c[0] - a[0]) / 6 - x, b[1] + (c[1] - a[1]) / 6 - y, c[0] - (e[0] - b[0]) / 6 - x, c[1] - (e[1] - b[1]) / 6 - y, c[0] - x, c[1] - y];
    d += `${i ? ' ' : ''}${nums.map(r).join(' ').replace(/ -/g, '-')}`;
    x += Math.round(c[0] - x);
    y += Math.round(c[1] - y);
  }
  return d;
}
