import type { Item, Lang } from './data.ts';
import type { MapState } from './state.ts';

/** Space covered by panels at each side of the scene, in pixels. */
export interface Inset { left: number; right: number; top: number; bottom: number }
export interface Moment { hover: Item | null; hold: { item: Item; share: number } | null }

/** What the 3D and the 2D view both offer, so that the rest of the tool does not care which one is on. */
export interface Drawing {
  /** Reads the state again. Moves the camera when the focus or the space changed. */
  show(state: MapState, options?: { move?: boolean; instant?: boolean }): void;
  /** Pointer over a node, or a hold in progress. */
  moment(m: Moment): void;
  pick(x: number, y: number, reach: number): Item | null;
  zoom(factor: number): void;
  /** Turns the scene around the focused node. The 2D view moves instead. */
  orbit(dx: number, dy: number): void;
  pan(dx: number, dy: number): void;
  resize(): void;
  /** One finger moves the scene instead of the page (MAP-20). */
  explore(on: boolean): void;
  rotate(on: boolean): void;
  dispose(): void;
}
export interface DrawingOptions {
  host: HTMLElement;
  lang: Lang;
  /** No flights, rotation or ring animation (MAP-33). */
  still: boolean;
  inset: () => Inset;
  /** The reader moved the scene. */
  moved: () => void;
  statusText: (item: Item) => string;
}
export const clamp = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v));
