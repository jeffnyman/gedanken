/**
 * Pythagorean light-clock triangle. Pure TypeScript: no DOM or React.
 *
 * While the light pulse crosses a moving clock once, the observer at rest sees:
 * - the tall side: the clock's height (what the rider sees the light cover)
 * - the base: how far the ship moves meanwhile
 * - the long side: the slanted path light actually travels
 *
 * Light covers the long side at c, and the ship covers the base at v in the
 * same time t. With c = 1, Pythagoras gives t² = (v·t)² + height², so
 * t = height / sqrt(1 - v²). Ratios are what matter, so height defaults to 1.
 */

import { MAX_SPEED, clampSpeed } from "../../physics/einstein/light-clock";

export { MAX_SPEED };

export interface LightClockTriangle {
  /** Clock height: light's path as the rider sees it. */
  readonly tall: number;
  /** Distance the ship moves while light crosses once. */
  readonly base: number;
  /** Light's slanted path as seen from rest. */
  readonly long: number;
  /** long ÷ tall: how many times longer each tick takes (the Lorentz factor). */
  readonly stretch: number;
}

/** Solve the triangle for a ship speed (fraction of c). Speed is clamped; the result is always finite. */
export function solveTriangle(speed: number, tall = 1): LightClockTriangle {
  const v = clampSpeed(speed);
  const height = Number.isFinite(tall) && tall > 0 ? tall : 1;
  const long = height / Math.sqrt(1 - v * v);
  return { tall: height, base: v * long, long, stretch: long / height };
}

/**
 * The speed that produces a given base length (for a clock of height 1),
 * used when the learner drags the triangle's corner. From base = v / sqrt(1 - v²).
 */
export function speedForBase(base: number): number {
  if (Number.isNaN(base) || base <= 0) return 0;
  if (!Number.isFinite(base)) return MAX_SPEED;
  return clampSpeed(base / Math.sqrt(1 + base * base));
}

/** Data the Math Forge challenge is judged on. */
export interface LorentzTriangleSnapshot {
  readonly speed: number;
  readonly stretch: number;
}

export function triangleSnapshot(speed: number): LorentzTriangleSnapshot {
  const { stretch } = solveTriangle(speed);
  return { speed: clampSpeed(speed), stretch };
}
