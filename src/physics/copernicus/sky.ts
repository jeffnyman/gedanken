/**
 * Sun-centered planets and how they look from Earth. Units: AU and years.
 * Orbits are circles at steady speed (as Copernicus assumed), with each
 * period from Kepler's third law (T = a^1.5) and small real inclinations so
 * retrograde paths form loops against the stars.
 *
 * Pure TypeScript: no DOM or React.
 */

export type PlanetId = "earth" | "mars" | "jupiter" | "saturn";
export type OuterPlanetId = Exclude<PlanetId, "earth">;

export interface Planet {
  readonly id: PlanetId;
  readonly name: string;
  /** Orbit radius in AU. */
  readonly radius: number;
  readonly inclinationDeg: number;
  /** Longitude where the orbit crosses Earth's orbital plane going north. */
  readonly nodeDeg: number;
}

export const PLANETS: Readonly<Record<PlanetId, Planet>> = {
  earth: { id: "earth", name: "Earth", radius: 1, inclinationDeg: 0, nodeDeg: 0 },
  mars: { id: "mars", name: "Mars", radius: 1.524, inclinationDeg: 1.85, nodeDeg: 49.6 },
  jupiter: { id: "jupiter", name: "Jupiter", radius: 5.203, inclinationDeg: 1.3, nodeDeg: 100.5 },
  saturn: { id: "saturn", name: "Saturn", radius: 9.537, inclinationDeg: 2.49, nodeDeg: 113.7 },
};

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const DEG = Math.PI / 180;
const safeTime = (t: number) => (Number.isFinite(t) ? t : 0);

/** Orbital period in years (Kepler's third law with circular orbits). */
export function orbitalPeriod(planet: Planet): number {
  return Math.pow(planet.radius, 1.5);
}

/**
 * Position relative to the Sun at time t (years). Every planet starts at
 * longitude 0 at t = 0, so each outer planet is at opposition then.
 */
export function heliocentric(planet: Planet, t: number): Vec3 {
  const longitude = (2 * Math.PI * safeTime(t)) / orbitalPeriod(planet);
  const node = planet.nodeDeg * DEG;
  const inclination = planet.inclinationDeg * DEG;
  const u = longitude - node;
  const xo = planet.radius * Math.cos(u);
  const yo = planet.radius * Math.sin(u) * Math.cos(inclination);
  return {
    x: xo * Math.cos(node) - yo * Math.sin(node),
    y: xo * Math.sin(node) + yo * Math.cos(node),
    z: planet.radius * Math.sin(u) * Math.sin(inclination),
  };
}

/** Position relative to Earth: what an Earth-centered (Ptolemaic) picture draws. */
export function geocentric(planet: Planet, t: number): Vec3 {
  const p = heliocentric(planet, t);
  const e = heliocentric(PLANETS.earth, t);
  return { x: p.x - e.x, y: p.y - e.y, z: p.z - e.z };
}

export interface SkyPosition {
  /** Degrees along the band of zodiac constellations, 0 to 360, increasing eastward. */
  readonly longitude: number;
  /** Degrees above (+) or below (−) that band. */
  readonly latitude: number;
}

export function normalizeDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Where the planet appears against the stars, as seen from Earth. */
export function skyPosition(planet: Planet, t: number): SkyPosition {
  const g = geocentric(planet, t);
  const distance = Math.hypot(g.x, g.y, g.z) || 1;
  return {
    longitude: normalizeDegrees(Math.atan2(g.y, g.x) / DEG),
    latitude: Math.asin(g.z / distance) / DEG,
  };
}

/** Signed difference b − a in degrees, in (−180, 180]. */
export function angleDifference(a: number, b: number): number {
  const d = normalizeDegrees(b - a);
  return d > 180 ? d - 360 : d;
}

/** Eastward drift against the stars in degrees per year (negative means retrograde). */
export function longitudeRate(planet: Planet, t: number): number {
  const h = 1e-4;
  const time = safeTime(t);
  return angleDifference(skyPosition(planet, time - h).longitude, skyPosition(planet, time + h).longitude) / (2 * h);
}

export function isRetrograde(planet: Planet, t: number): boolean {
  return longitudeRate(planet, t) < 0;
}

/** Angle between the Sun and the planet as seen from Earth (180° at opposition). */
export function elongation(planet: Planet, t: number): number {
  const g = geocentric(planet, t);
  const e = heliocentric(PLANETS.earth, t);
  const sun = { x: -e.x, y: -e.y, z: -e.z };
  const dot = g.x * sun.x + g.y * sun.y + g.z * sun.z;
  const cos = dot / ((Math.hypot(g.x, g.y, g.z) || 1) * (Math.hypot(sun.x, sun.y, sun.z) || 1));
  return Math.acos(Math.min(1, Math.max(-1, cos))) / DEG;
}

/** Time between one opposition and the next (Earth laps the planet), in years. */
export function synodicPeriod(planet: Planet): number {
  return 1 / Math.abs(1 - 1 / orbitalPeriod(planet));
}

export interface SkyPoint extends SkyPosition {
  readonly retrograde: boolean;
}

/** The planet's recent path across the sky, sampled from t − span to t. */
export function skyTrail(planet: Planet, t: number, span: number, samples = 240): SkyPoint[] {
  const time = safeTime(t);
  const count = Math.max(2, Math.floor(samples));
  return Array.from({ length: count + 1 }, (_, i) => {
    const ti = time - span + (span * i) / count;
    return { ...skyPosition(planet, ti), retrograde: isRetrograde(planet, ti) };
  });
}

/** Data the module's challenges are judged on. */
export interface CopernicusSnapshot {
  readonly paused: boolean;
  readonly retrograde: boolean;
  readonly view: "sun" | "earth";
}
