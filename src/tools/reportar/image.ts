import type { Content } from './alert.ts';

/** Draws the alert as an image, in this browser only. Text goes in as pixels, so it can never run as code. */
const width = 1080;
const pad = 56;
const font = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const ink = '#12201a';
const soft = '#38493f';
const bands = [{ fill: '#a8321a', text: '#ffffff' }, { fill: '#f2b233', text: ink }, { fill: '#1d6b40', text: '#ffffff' }];
/** Official TLP 2.0 colours, always on black. */
const tlpColour = { 'TLP:RED': '#ff2b2b', 'TLP:AMBER+STRICT': '#ffc000', 'TLP:AMBER': '#ffc000', 'TLP:GREEN': '#33ff00', 'TLP:CLEAR': '#ffffff' };

type Shape =
  | { kind: 'box'; x: number; y: number; w: number; h: number; fill: string }
  | { kind: 'text'; x: number; y: number; size: number; bold: boolean; fill: string; text: string };

const fontOf = (size: number, bold: boolean) => `${bold ? 700 : 400} ${size}px ${font}`;

/** Breaks text into lines that fit. A long word, such as an address, is broken where it must be. */
function wrap(g: CanvasRenderingContext2D, text: string, room: number): string[] {
  const fits = (s: string) => g.measureText(s).width <= room;
  return text.split('\n').flatMap((paragraph) => {
    const lines: string[] = [];
    let line = '';
    for (const word of paragraph.split(' ')) {
      const longer = line ? `${line} ${word}` : word;
      if (fits(longer)) { line = longer; continue; }
      if (line) lines.push(line);
      line = '';
      for (const c of word) {
        if (line && !fits(line + c)) { lines.push(line); line = ''; }
        line += c;
      }
    }
    return [...lines, line];
  });
}

function layout(g: CanvasRenderingContext2D, c: Content, severity: number): { shapes: Shape[]; height: number } {
  const shapes: Shape[] = [];
  const band = bands[severity] ?? { fill: ink, text: '#ffffff' };
  let y = 0;
  /** Adds wrapped text and returns the y below it. */
  const say = (text: string, x: number, top: number, room: number, size: number, bold: boolean, fill: string): number => {
    g.font = fontOf(size, bold);
    const lines = wrap(g, text, room);
    lines.forEach((l, i) => shapes.push({ kind: 'text', x, y: top + size + i * size * 1.35, size, bold, fill, text: l }));
    return top + lines.length * size * 1.35;
  };
  const room = width - pad * 2;

  if (c.drill) {
    const box: Shape = { kind: 'box', x: 0, y: 0, w: width, h: 0, fill: ink };
    shapes.push(box);
    y = say(c.drill, pad, 26, room, 46, true, '#ffffff');
    y = say(c.drillNote, pad, y, room, 30, false, '#ffffff') + 24;
    box.h = y;
  }
  const head: Shape = { kind: 'box', x: 0, y, w: width, h: 0, fill: band.fill };
  shapes.push(head);
  let below = say(c.title, pad, y + 32, room, 56, true, band.text);
  below = say(c.means, pad, below, room, 34, false, band.text) + 28;
  head.h = below - y;
  y = below + 28;

  y = say(c.origin.join(' | '), pad, y, room, 36, true, ink) + 16;
  g.font = fontOf(30, true);
  const badge = g.measureText(c.tlp).width + 32;
  shapes.push({ kind: 'box', x: pad, y, w: badge, h: 54, fill: '#000000' });
  shapes.push({ kind: 'text', x: pad + 16, y: y + 38, size: 30, bold: true, fill: tlpColour[c.tlp], text: c.tlp });
  y = Math.max(y + 54, say(c.tlpMeans, pad + badge + 20, y + 5, room - badge - 20, 30, false, soft)) + 24;

  for (const r of c.rows) {
    shapes.push({ kind: 'box', x: pad, y, w: room, h: 2, fill: '#d3ddd7' });
    const label = say(r.label, pad, y + 14, 230, 32, true, soft);
    y = Math.max(label, say(r.value, pad + 250, y + 14, room - 250, 34, false, ink)) + 14;
  }

  const foot: Shape = { kind: 'box', x: 0, y: y + 14, w: width, h: 0, fill: '#e3eae6' };
  shapes.push(foot);
  below = say(c.confirm, pad, y + 36, room, 30, true, ink);
  below = say(c.notice, pad, below + 4, room, 30, false, ink) + 28;
  foot.h = below - foot.y;
  return { shapes, height: Math.ceil(below) };
}

export function draw(canvas: HTMLCanvasElement, content: Content, severity: number): void {
  const g = canvas.getContext('2d');
  if (!g) return;
  const { shapes, height } = layout(g, content, severity);
  canvas.width = width;
  canvas.height = height;
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, width, height);
  for (const s of shapes) {
    g.fillStyle = s.fill;
    if (s.kind === 'box') g.fillRect(s.x, s.y, s.w, s.h);
    else {
      g.font = fontOf(s.size, s.bold);
      g.fillText(s.text, s.x, s.y);
    }
  }
}
