/**
 * Measuring an inner planet's distance with nothing but an angle.
 * Pure TypeScript: no DOM or React. Units: AU, with Earth's orbit radius 1.
 *
 * Seen from Earth, Venus never strays far from the Sun. Its greatest angle
 * from the Sun comes when Earth's line of sight just grazes Venus's orbit,
 * which makes a right angle at Venus. In that right triangle,
 * Venus's distance ÷ Earth's distance = the sine of the angle.
 */

export type InnerPlanetId = "venus" | "mercury";

export const INNER_PLANETS: Readonly<Record<InnerPlanetId, { readonly name: string; readonly radius: number }>> = {
  venus: { name: "Venus", radius: 0.723 },
  mercury: { name: "Mercury", radius: 0.387 },
};

const DEG = Math.PI / 180;

/**
 * Angle (degrees) between the Sun and the planet as seen from Earth, with
 * Earth at (1, 0), the Sun at the origin, and the planet at `angleDeg` around
 * its own orbit (0° = between Earth and Sun).
 */
export function elongationAt(radius: number, angleDeg: number): number {
  const r = Number.isFinite(radius) ? Math.min(Math.max(radius, 0), 0.999) : 0;
  const theta = (Number.isFinite(angleDeg) ? angleDeg : 0) * DEG;
  const px = r * Math.cos(theta);
  const py = r * Math.sin(theta);
  const tx = px - 1;
  const ty = py;
  const length = Math.hypot(tx, ty) || 1;
  const cos = -tx / length; // the Sun is in direction (−1, 0) from Earth
  return Math.acos(Math.min(1, Math.max(-1, cos))) / DEG;
}

/** The largest elongation the planet can reach: asin(radius). */
export function greatestElongation(radius: number): number {
  const r = Number.isFinite(radius) ? Math.min(Math.max(radius, 0), 0.999) : 0;
  return Math.asin(r) / DEG;
}

/** Recover the orbit radius from a measured greatest elongation: the sine ratio. */
export function radiusFromElongation(elongationDeg: number): number {
  if (!Number.isFinite(elongationDeg)) return 0;
  return Math.sin(Math.min(Math.max(elongationDeg, 0), 90) * DEG);
}

/** Where the planet sits in its orbit at greatest elongation (east side), in degrees. */
export function angleAtGreatestElongation(radius: number): number {
  const r = Math.min(Math.max(radius, 0), 0.999);
  return Math.acos(r) / DEG;
}

/** Data the Math Forge challenge is judged on. */
export interface ElongationSnapshot {
  readonly planet: InnerPlanetId;
  readonly elongation: number;
  readonly greatest: number;
}

export function elongationSnapshot(planet: InnerPlanetId, angleDeg: number): ElongationSnapshot {
  const { radius } = INNER_PLANETS[planet];
  return { planet, elongation: elongationAt(radius, angleDeg), greatest: greatestElongation(radius) };
}
