/**
 * Conic sections: slicing a cone with a tilted plane, and the curve the
 * slice makes. Pure TypeScript: no DOM or React.
 *
 * For a cone whose sides make angle α with its axis, a plane tilted β from
 * the horizontal cuts a curve of eccentricity e = sin β / cos α
 * (a classical result, proved neatly with Dandelin's spheres in 1822).
 */

export const CONE_HALF_ANGLE = 30;
export const MAX_TILT = 89;

export type ConicKind = "circle" | "ellipse" | "parabola" | "hyperbola";

const DEG = Math.PI / 180;

export function clampTilt(tiltDeg: number): number {
  if (Number.isNaN(tiltDeg)) return 0;
  return Math.min(Math.max(tiltDeg, 0), MAX_TILT);
}

export function eccentricityForTilt(tiltDeg: number, halfAngleDeg = CONE_HALF_ANGLE): number {
  return Math.sin(clampTilt(tiltDeg) * DEG) / Math.cos(halfAngleDeg * DEG);
}

/** The tilt that makes the plane parallel to the cone's side: the parabola. */
export function parabolaTilt(halfAngleDeg = CONE_HALF_ANGLE): number {
  return 90 - halfAngleDeg;
}

export function conicKind(e: number): ConicKind {
  if (e < 0.005) return "circle";
  if (Math.abs(e - 1) < 0.005) return "parabola";
  return e < 1 ? "ellipse" : "hyperbola";
}

/**
 * Points of the curve in its own plane, with one focus at the origin:
 * r = p / (1 + e·cos θ). Open curves (e ≥ 1) are cut off at radius `reach`.
 */
export function conicPoints(e: number, p = 1, reach = 6, samples = 720): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const theta = -Math.PI + (2 * Math.PI * i) / samples;
    const denominator = 1 + e * Math.cos(theta);
    if (denominator <= 1e-6) continue;
    const r = p / denominator;
    if (r > reach) continue;
    points.push({ x: r * Math.cos(theta), y: r * Math.sin(theta) });
  }
  return points;
}

/**
 * Equal-area wedges: where an orbit of eccentricity e puts the planet over a
 * window of time starting at `startFraction` of a period, and how far it
 * travels in that window. The window's area is always the same.
 */
export function windowArc(e: number, startFraction: number, widthFraction: number, samples = 200): number {
  const ecc = Math.min(Math.max(e, 0), 0.95);
  let length = 0;
  let previous: { x: number; y: number } | undefined;
  for (let i = 0; i <= samples; i++) {
    const M = 2 * Math.PI * (startFraction + (widthFraction * i) / samples);
    let E = M;
    for (let k = 0; k < 30; k++) E -= (E - ecc * Math.sin(E) - M) / (1 - ecc * Math.cos(E));
    const point = { x: Math.cos(E) - ecc, y: Math.sqrt(1 - ecc * ecc) * Math.sin(E) };
    if (previous) length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }
  return length;
}

/** Data the Math Forge challenges are judged on. */
export interface ConicsSnapshot {
  readonly eccentricity: number;
  /** Center of the equal-time window, as a fraction of a period from perihelion (0 = closest to the Sun). */
  readonly windowCenter: number;
}
