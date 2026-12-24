import type { Status } from './data.ts';
import { statusPaths } from './status.ts';

/** Text always goes in as text, never as HTML (MAP-46). */
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
export function draw<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, String(v));
  return el;
}
export function statusBadge(status: Status, text: string): HTMLElement {
  const badge = make('span', `mm-status mm-${status}`);
  const icon = draw('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true' });
  icon.append(draw('path', { d: statusPaths[status] }));
  badge.append(icon, make('span', '', text));
  return badge;
}

let pen: CanvasRenderingContext2D | null = null;
export const fontFamily = '"Jost", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export function widthOf(text: string, size: number, weight: number): number {
  pen ??= document.createElement('canvas').getContext('2d');
  if (!pen) return text.length * size * 0.56;
  pen.font = `${weight} ${size}px ${fontFamily}`;
  return pen.measureText(text).width;
}
/** At most two lines, as even as possible (MAP-11). */
export function twoLines(text: string, size: number, weight: number, most: number): { lines: string[]; width: number } {
  const whole = widthOf(text, size, weight);
  const words = text.split(' ');
  if (whole <= most || words.length === 1) return { lines: [text], width: whole };
  let best = { lines: [text], width: whole };
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const width = Math.max(...lines.map((l) => widthOf(l, size, weight)));
    if (width < best.width) best = { lines, width };
  }
  return best;
}
