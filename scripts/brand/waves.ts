// Draws the line-wave artwork: ribbons of thin curves that turn over themselves and fade at both ends.
import { random, save, smooth, type Point } from './lib.ts';

/** The one colour of the lines, from the brief. */
const stroke = '#2F6470';
interface Ribbon {
  lines: number;
  /** Where the ribbon enters and leaves, as a share of the frame. */
  from: Point; to: Point;
  swing: number; turns: number; width: number; phase: number;
}

function draw(name: string, w: number, h: number, seed: number, ribbons: Ribbon[], limitKb: number): void {
  const rnd = random(seed);
  const body = ribbons.map((b, n) => {
    const [x0, y0, x1, y1] = [b.from[0] * w, b.from[1] * h, b.to[0] * w, b.to[1] * h];
    const steps = Math.max(6, Math.round(b.turns * 6));
    const wobble = rnd() * 0.6;
    const paths = Array.from({ length: b.lines }, (_, i) => {
      const t = i / (b.lines - 1) - 0.5;
      const points = Array.from({ length: steps + 1 }, (_, k): Point => {
        const s = k / steps;
        const a = b.phase + s * b.turns * Math.PI * 2;
        const middle = y0 + (y1 - y0) * s + Math.sin(a) * b.swing * h;
        // The width goes through zero, so the ribbon seems to turn over.
        const spread = b.width * h * (0.62 + 0.38 * Math.cos(a * 0.8 + wobble + t * 1.6));
        // Lines near the edges lag behind, which opens the ribbon like a fan.
        return [x0 + (x1 - x0) * s, middle + t * spread + Math.sin(a * 0.9 + t * 3) * t * b.width * h * 0.5];
      });
      // Brighter in the middle of the ribbon: 10 to 35% opacity.
      const opacity = (0.14 + 0.21 * (1 - Math.abs(t) * 2)).toFixed(2).replace(/^0/, '');
      return `<path opacity="${opacity}" d="${smooth(points)}"/>`;
    });
    return `<linearGradient id="f${n}" gradientUnits="userSpaceOnUse" x1="${Math.round(x0)}" y1="${Math.round(y0)}" x2="${Math.round(x1)}" y2="${Math.round(y1)}"><stop stop-color="${stroke}" stop-opacity="0"/><stop offset=".22" stop-color="${stroke}"/><stop offset=".78" stop-color="${stroke}"/><stop offset="1" stop-color="${stroke}" stop-opacity="0"/></linearGradient><g stroke="url(#f${n})">${paths.join('')}</g>`;
  }).join('');
  save(name, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="1.5">${body}</g></svg>\n`, limitKb);
}

draw('wave-hero.svg', 2400, 1200, 11, [
  { lines: 54, from: [-0.06, 0.78], to: [1.06, 0.3], swing: 0.14, turns: 1.1, width: 0.5, phase: 0.4 },
  { lines: 46, from: [-0.04, 0.2], to: [1.04, 0.86], swing: 0.12, turns: 1.2, width: 0.36, phase: 2.4 },
], 60);
draw('wave-hero-mobile.svg', 800, 1200, 23, [
  // Rises from the lower left and leaves at the right, below the words.
  { lines: 24, from: [-0.25, 0.98], to: [1.25, 0.66], swing: 0.06, turns: 0.95, width: 0.3, phase: 1.1 },
  { lines: 20, from: [0.35, -0.02], to: [1.3, 0.2], swing: 0.04, turns: 0.8, width: 0.16, phase: 0.2 },
], 25);
draw('wave-banner.svg', 2400, 600, 37, [
  { lines: 44, from: [-0.05, 0.62], to: [1.05, 0.42], swing: 0.16, turns: 1.2, width: 0.7, phase: 0.9 },
], 60);
draw('wave-banner-mobile.svg', 800, 600, 41, [
  { lines: 20, from: [-0.2, 0.85], to: [1.2, 0.6], swing: 0.08, turns: 0.9, width: 0.42, phase: 1.4 },
], 25);
