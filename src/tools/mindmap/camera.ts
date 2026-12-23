import { cross, dot, length, sub, unit, type Vec } from './layout.ts';

/** Where the camera is, as the point it looks at, the direction from that point, and how far. */
export interface View { target: Vec; direction: Vec; distance: number }
export const fieldOfView = 45;
export const tangent = Math.tan((fieldOfView * Math.PI) / 360);

export interface Ball { at: Vec; radius: number; weight: number }

/** Right and up for a camera that looks along -direction, with the vertical kept vertical. */
export function axes(direction: Vec): { right: Vec; up: Vec } {
  const right = unit(cross({ x: 0, y: 1, z: 0 }, direction));
  return { right, up: cross(direction, right) };
}

/** Distance at which every ball fits in a frame of the given width and height, both as a share of the scene's height. */
export function fitDistance(balls: readonly Ball[], target: Vec, direction: Vec, width: number, height: number): number {
  const { right, up } = axes(direction);
  return balls.reduce((most, b) => {
    const d = sub(b.at, target);
    const near = dot(d, direction);
    return Math.max(most, near + (Math.abs(dot(d, right)) + b.radius) / (tangent * width), near + (Math.abs(dot(d, up)) + b.radius) / (tangent * height));
  }, 0);
}

/** Directions to try: all around, never far above or below. */
const candidates: Vec[] = [-0.42, -0.2, 0.08, 0.3, 0.52].flatMap((y) => Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  return { x: Math.sin(angle) * r, y, z: Math.cos(angle) * r };
}));

/**
 * The side from which these balls hide each other least and leave most room for labels. Balls with more weight count more.
 * Tries fixed directions, so the answer is always the same. The rest are nodes that should not come between the camera
 * and the subject; usual is the distance to judge that from.
 */
export function bestDirection(balls: readonly Ball[], target: Vec, width: number, height: number, prefer?: Vec, rest: readonly Ball[] = [], usual = 0): Vec {
  let best: Vec = { x: 0, y: 0.2, z: 1 }, bestScore = Infinity;
  for (const direction of candidates) {
    const { right, up } = axes(direction);
    const distance = fitDistance(balls, target, direction, width, height);
    const flat = balls.map((b) => { const d = sub(b.at, target); const k = distance / Math.max(1, distance - dot(d, direction)); return { x: dot(d, right) * k, y: dot(d, up) * k, r: b.radius * k, w: b.weight }; });
    let score = distance * 0.004 * balls.length;
    for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
      const a = flat[i], b = flat[j];
      if (!a || !b) continue;
      // Labels are wide and sit above, so room to the sides matters more than room above.
      const apart = Math.hypot((a.x - b.x) * 0.55, a.y - b.y);
      const wanted = a.r + b.r + 14;
      if (apart < wanted) score += (1 - apart / wanted) * a.w * b.w;
    }
    for (const b of rest) {
      const d = sub(b.at, target), near = dot(d, direction);
      if (near < usual * 0.12) continue;
      // In front of the subject: worse the nearer it is to the line of sight.
      const aside = Math.hypot(dot(d, right), dot(d, up)) / Math.max(1, usual - near) / tangent;
      if (near < usual && aside < 1.2) score += (1.2 - aside) * (0.8 + (3 * near) / usual) * b.weight;
    }
    // Among good views, take the one that turns the camera least.
    if (prefer) score += (1 - dot(direction, unit(prefer))) * 0.6;
    if (score < bestScore) { bestScore = score; best = direction; }
  }
  return unit(best);
}

const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** A point on the flight from one view to another, 0 to 1: a smooth start and stop, turning the short way round. */
export function between(from: View, to: View, t: number): View {
  const k = ease(Math.min(1, Math.max(0, t)));
  const mix = (a: number, b: number) => a + (b - a) * k;
  const angle = (v: Vec) => Math.atan2(v.x, v.z);
  let turn = angle(to.direction) - angle(from.direction);
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const at = angle(from.direction) + turn * k;
  const y = mix(from.direction.y, to.direction.y);
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const move = length(sub(to.target, from.target));
  return {
    target: { x: mix(from.target.x, to.target.x), y: mix(from.target.y, to.target.y), z: mix(from.target.z, to.target.z) },
    direction: { x: Math.sin(at) * r, y, z: Math.cos(at) * r },
    // Rises a little on long flights, to keep the surroundings in sight.
    distance: mix(from.distance, to.distance) + Math.sin(Math.PI * k) * Math.min(move * 0.25, from.distance * 0.5),
  };
}
