/**
 * Kepler's Mars: an ellipse with the Sun at one focus, swept at a rate that
 * covers equal areas in equal times. Units: AU and years. The Sun is at the
 * origin and perihelion (closest approach) lies along +x.
 *
 * Pure TypeScript: no DOM or React.
 */

export const MARS = { a: 1.524, e: 0.0934, period: 1.881 } as const;

/** Tycho's best naked-eye positions were good to about this many arcminutes. */
export const TYCHO_ACCURACY_ARCMIN = 2;

export const MAX_ECCENTRICITY = 0.95;
const TWO_PI = 2 * Math.PI;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export function clampEccentricity(e: number): number {
  if (Number.isNaN(e)) return 0;
  return Math.min(Math.max(e, 0), MAX_ECCENTRICITY);
}

/**
 * Solve Kepler's equation E − e·sin E = M for E (radians) by Newton's
 * method. Converges for any e below 1; always returns a finite number.
 */
export function solveKepler(meanAnomaly: number, eccentricity: number): number {
  const e = clampEccentricity(eccentricity);
  const M = Number.isFinite(meanAnomaly) ? ((meanAnomaly % TWO_PI) + TWO_PI) % TWO_PI : 0;
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 50; i++) {
    const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= delta;
    if (Math.abs(delta) < 1e-14) break;
  }
  return E;
}

/** Position at time t (years since perihelion) on an orbit with the Sun at a focus. */
export function orbitPosition(a: number, e: number, period: number, t: number): Point {
  const ecc = clampEccentricity(e);
  const M = (TWO_PI * (Number.isFinite(t) ? t : 0)) / period;
  const E = solveKepler(M, ecc);
  return { x: a * (Math.cos(E) - ecc), y: a * Math.sqrt(1 - ecc * ecc) * Math.sin(E) };
}

/** Area swept by the Sun–planet line between two times: equal in equal times. */
export function sweptArea(a: number, e: number, period: number, t1: number, t2: number): number {
  const ecc = clampEccentricity(e);
  return Math.PI * a * a * Math.sqrt(1 - ecc * ecc) * ((t2 - t1) / period);
}

/** Positions of Mars at evenly spaced times, standing in for the positions Kepler reconstructed from Tycho's records. */
export function tychoPositions(count = 10, phase = 0.03): Point[] {
  return Array.from({ length: count }, (_, k) =>
    orbitPosition(MARS.a, MARS.e, MARS.period, ((k + phase) / count) * MARS.period),
  );
}

export type ShapeKind = "circle" | "ellipse";

/**
 * A trial orbit of size a with the Sun at the origin. `offset` moves the
 * curve's center away from the Sun (along −x). As a circle, the Sun simply
 * sits off-center; as an ellipse, the Sun sits at a focus (offset = a·e).
 */
export interface TrialOrbit {
  readonly kind: ShapeKind;
  readonly a: number;
  readonly offset: number;
}

export function trialCurve(orbit: TrialOrbit, samples = 2880): Point[] {
  const c = Math.min(Math.max(orbit.offset, 0), orbit.a * MAX_ECCENTRICITY);
  const b = orbit.kind === "ellipse" ? Math.sqrt(orbit.a * orbit.a - c * c) : orbit.a;
  return Array.from({ length: samples }, (_, i) => {
    const angle = (TWO_PI * i) / samples;
    return { x: -c + orbit.a * Math.cos(angle), y: b * Math.sin(angle) };
  });
}

/**
 * Largest miss between the observed positions and a trial orbit, as an angle
 * seen from the Sun, in arcminutes (60 arcminutes = 1 degree).
 */
export function largestMissArcmin(points: readonly Point[], orbit: TrialOrbit): number {
  const curve = trialCurve(orbit);
  let worst = 0;
  for (const p of points) {
    // Distance to the curve itself (its short straight segments), not just to its sample points.
    let best = Number.POSITIVE_INFINITY;
    for (let i = 0; i < curve.length; i++) {
      const q = curve[i]!;
      const s = curve[(i + 1) % curve.length]!;
      const dx = s.x - q.x;
      const dy = s.y - q.y;
      const along = Math.min(1, Math.max(0, ((p.x - q.x) * dx + (p.y - q.y) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, (p.x - q.x - along * dx) ** 2 + (p.y - q.y - along * dy) ** 2);
    }
    const r = Math.hypot(p.x, p.y) || 1;
    worst = Math.max(worst, (Math.sqrt(best) / r) * (180 / Math.PI) * 60);
  }
  return worst;
}

/** Data the module's challenges are judged on. */
export interface KeplerSnapshot {
  readonly shape: ShapeKind;
  readonly largestMissArcmin: number;
  readonly showWedges: boolean;
}
