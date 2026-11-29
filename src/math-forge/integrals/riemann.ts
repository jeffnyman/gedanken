/**
 * Slicing areas: total distance is the area under a speed-time graph, found
 * by adding up thin rectangles (speed × a short time). Pure TypeScript: no
 * DOM or React. Units: meters and seconds.
 */

import { G } from "../derivatives/secant";

export const DURATION = 3;
export const MIN_SLICES = 1;
export const MAX_SLICES = 200;

export type CurveId = "free-fall" | "air";

export interface SpeedCurve {
  readonly id: CurveId;
  readonly speed: (t: number) => number;
  /** Exact distance over [0, DURATION]; used only to judge the estimate. */
  readonly exactDistance: number;
}

/** Simplified air resistance (proportional to speed) for a light ball; terminal speed in m/s. */
export const TERMINAL_SPEED = 10;
const TAU = TERMINAL_SPEED / G;

export const curves: Readonly<Record<CurveId, SpeedCurve>> = {
  "free-fall": {
    id: "free-fall",
    speed: (t) => G * t,
    exactDistance: 0.5 * G * DURATION * DURATION,
  },
  air: {
    id: "air",
    speed: (t) => TERMINAL_SPEED * (1 - Math.exp(-t / TAU)),
    exactDistance: TERMINAL_SPEED * (DURATION - TAU * (1 - Math.exp(-DURATION / TAU))),
  },
};

export function clampSlices(n: number): number {
  if (!Number.isFinite(n)) return Number.isNaN(n) ? MIN_SLICES : MAX_SLICES;
  return Math.min(Math.max(Math.round(n), MIN_SLICES), MAX_SLICES);
}

export interface Slice {
  readonly start: number;
  readonly width: number;
  /** Speed at the start of the slice, held constant across it. */
  readonly height: number;
}

/** Cut [0, DURATION] into n slices, each using the speed at its start (a left sum). */
export function slicesFor(curve: SpeedCurve, n: number): Slice[] {
  const count = clampSlices(n);
  const width = DURATION / count;
  return Array.from({ length: count }, (_, i) => ({ start: i * width, width, height: curve.speed(i * width) }));
}

export function sliceTotal(slices: readonly Slice[]): number {
  return slices.reduce((sum, s) => sum + s.width * s.height, 0);
}

/** Data the Math Forge challenge is judged on. */
export interface RiemannSnapshot {
  readonly curve: CurveId;
  readonly slices: number;
  readonly estimate: number;
  readonly exact: number;
}

export function riemannSnapshot(curveId: CurveId, n: number): RiemannSnapshot {
  const curve = curves[curveId];
  const slices = slicesFor(curve, n);
  return { curve: curveId, slices: slices.length, estimate: sliceTotal(slices), exact: curve.exactDistance };
}

export function relativeShortfall(snapshot: RiemannSnapshot): number {
  return (snapshot.exact - snapshot.estimate) / snapshot.exact;
}
