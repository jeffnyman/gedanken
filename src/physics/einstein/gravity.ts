/**
 * General relativity in the weak field. Pure TypeScript: no DOM or React.
 *
 * Normalized units: the mass's Schwarzschild radius r_s = 2GM/c² is 1 and
 * c = 1, so GM = 1/2. Paths stay outside MIN_RADIUS so nothing divides by
 * zero near the center.
 */

export const GM = 0.5;
/** Light can circle a mass at 1.5 r_s; nothing in these simulations goes closer. */
export const PHOTON_SPHERE = 1.5;
/** The dense star at the center of the 3D scene, in Schwarzschild radii. */
export const BODY_RADIUS = 3;
export const MIN_RADIUS = PHOTON_SPHERE;

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

/** Total bend of a light ray passing at distance b (radians): Einstein 2r_s/b, Newton r_s/b. */
export function deflection(impact: number, theory: "einstein" | "newton"): number {
  const b = Math.max(Number.isFinite(impact) ? impact : MIN_RADIUS, MIN_RADIUS);
  return (theory === "einstein" ? 2 : 1) / b;
}

export interface TracedRay {
  readonly points: Vec2[];
  /** Final bend (radians), or undefined if the ray hit the body. */
  readonly bend: number | undefined;
}

/**
 * Trace a light ray coming in from the left at height `impact`, in the weak
 * field: light is pulled like a particle moving at c, with Einstein's pull
 * twice Newton's (half from space being stretched, half from time).
 */
export function traceRay(
  impact: number,
  theory: "einstein" | "newton",
  halfWidth: number,
  step = 0.05,
  stopRadius = BODY_RADIUS,
): TracedRay {
  const factor = theory === "einstein" ? 2 : 1;
  let p = { x: -halfWidth, y: Math.max(impact, MIN_RADIUS) };
  let v = { x: 1, y: 0 };
  const points: Vec2[] = [p];
  const maxSteps = Math.ceil((4 * halfWidth) / step);
  for (let i = 0; i < maxSteps && p.x < halfWidth; i++) {
    const r = Math.max(Math.hypot(p.x, p.y), MIN_RADIUS);
    if (r <= stopRadius) return { points, bend: undefined };
    const a = (factor * GM) / (r * r * r);
    v = { x: v.x - a * p.x * step, y: v.y - a * p.y * step };
    const speed = Math.hypot(v.x, v.y);
    v = { x: v.x / speed, y: v.y / speed };
    p = { x: p.x + v.x * step, y: p.y + v.y * step };
    if (i % 4 === 0) points.push(p);
  }
  points.push(p);
  return { points, bend: Math.atan2(-v.y, v.x) };
}

/**
 * Height of Flamm's surface (1916): how space, not time, is stretched around
 * the mass, drawn as a well that is deepest at the body and flattens outward.
 * Zero at `edge`; negative inside.
 */
export function wellDepth(radius: number, edge: number, bodyRadius = BODY_RADIUS): number {
  const r = Math.min(Math.max(Number.isFinite(radius) ? radius : bodyRadius, bodyRadius), edge);
  const flamm = (x: number) => 2 * Math.sqrt(x - 1);
  return flamm(r) - flamm(edge);
}

export interface OrbitState {
  readonly position: Vec2;
  readonly velocity: Vec2;
}

/**
 * Pull on an orbiting planet: Newton's GM/r², plus Einstein's correction
 * 3L²/r² (in units with c = 1), which makes the orbit's closest point creep around.
 */
export function orbitAcceleration(state: OrbitState, einstein: boolean): Vec2 {
  const { position: p, velocity: v } = state;
  const r = Math.max(Math.hypot(p.x, p.y), MIN_RADIUS);
  const angularMomentum = p.x * v.y - p.y * v.x;
  const correction = einstein ? 1 + (3 * angularMomentum * angularMomentum) / (r * r) : 1;
  const a = (-GM * correction) / (r * r * r);
  return { x: a * p.x, y: a * p.y };
}

/** One velocity-Verlet step. */
export function stepOrbit(state: OrbitState, dt: number, einstein: boolean): OrbitState {
  const a0 = orbitAcceleration(state, einstein);
  const position = {
    x: state.position.x + state.velocity.x * dt + 0.5 * a0.x * dt * dt,
    y: state.position.y + state.velocity.y * dt + 0.5 * a0.y * dt * dt,
  };
  const half = { x: state.velocity.x + 0.5 * a0.x * dt, y: state.velocity.y + 0.5 * a0.y * dt };
  const a1 = orbitAcceleration({ position, velocity: half }, einstein);
  return { position, velocity: { x: half.x + 0.5 * a1.x * dt, y: half.y + 0.5 * a1.y * dt } };
}

/** Start at the farthest point of an orbit with semi-major axis a and eccentricity e. */
export function orbitStart(a: number, e: number): OrbitState {
  const apo = a * (1 + e);
  const speed = Math.sqrt((GM * (1 - e)) / (a * (1 + e)));
  return { position: { x: -apo, y: 0 }, velocity: { x: 0, y: -speed } };
}

/** Einstein's predicted turn of the closest point per orbit (radians): 6πGM / (c² a (1 − e²)). */
export function precessionPerOrbit(a: number, e: number): number {
  return (6 * Math.PI * GM) / (a * (1 - e * e));
}

// Real-world checks, in SI units.
const G_M_SUN = 1.32712440018e20;
const C = 299_792_458;
const SUN_RADIUS = 6.957e8;
const ARCSEC_PER_RADIAN = (180 / Math.PI) * 3600;

/** Bend of starlight grazing the Sun, in arcseconds: Einstein about 1.75, Newton about 0.87. */
export function sunDeflectionArcsec(theory: "einstein" | "newton"): number {
  const factor = theory === "einstein" ? 4 : 2;
  return ((factor * G_M_SUN) / (C * C * SUN_RADIUS)) * ARCSEC_PER_RADIAN;
}

/** Mercury's extra turn per century from general relativity, in arcseconds (about 43). */
export function mercuryPrecessionArcsecPerCentury(): number {
  const a = 5.7909e10;
  const e = 0.2056;
  const periodDays = 87.969;
  const perOrbit = (6 * Math.PI * G_M_SUN) / (C * C * a * (1 - e * e));
  return perOrbit * (36525 / periodDays) * ARCSEC_PER_RADIAN;
}

/** Data the module's challenges are judged on. */
export interface GravitySnapshot {
  /** Closest impact (in r_s) of a light ray fired so far, if any. */
  readonly closestRay: number | undefined;
  /** Orbits completed with Einstein's correction switched on. */
  readonly einsteinOrbits: number;
}
