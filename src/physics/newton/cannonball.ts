/**
 * Newton's cannonball, in normalized units: Earth's radius = 1 and GM = 1, so
 * a circular orbit skimming the surface has speed 1 and period 2π.
 * (Multiply speeds by SURFACE_ORBIT_KM_S to get real Earth values.)
 *
 * Pure TypeScript: no DOM or React.
 */

export const EARTH_RADIUS = 1;
export const GM = 1;

/** Real speed (km/s) of a circular orbit at Earth's surface, for labels. */
export const SURFACE_ORBIT_KM_S = 7.91;

/** Newton's mountain, exaggerated (as in his own diagram) so it is visible. */
export const MOUNTAIN_HEIGHT = 0.1;

/** Launch speeds are clamped to [0, MAX_LAUNCH_SPEED] (about 11.9 km/s, past escape). */
export const MAX_LAUNCH_SPEED = 1.5;

/** Beyond this radius a shot counts as escaped and stops being integrated. */
export const ESCAPE_RADIUS = 8;

/** Guard against dividing by zero near the center. */
const MIN_RADIUS = 1e-6;

/** Largest integration step; larger frame deltas are subdivided. */
export const MAX_SUBSTEP = 0.002;

export interface Vector {
  readonly x: number;
  readonly y: number;
}

export interface BodyState {
  readonly position: Vector;
  readonly velocity: Vector;
}

export type Outcome = "lands" | "orbits" | "escapes";

export interface Shot {
  readonly body: BodyState;
  readonly time: number;
  /** "flying" until the ball lands or leaves the scene. */
  readonly status: "flying" | "landed" | "escaped";
}

export function clampLaunchSpeed(speed: number): number {
  if (Number.isNaN(speed)) return 0;
  return Math.min(Math.max(speed, 0), MAX_LAUNCH_SPEED);
}

const radiusOf = (p: Vector): number => Math.max(Math.hypot(p.x, p.y), MIN_RADIUS);

/** Gravitational acceleration toward Earth's center: GM / r², finite everywhere. */
export function gravity(position: Vector): Vector {
  const r = radiusOf(position);
  const scale = -GM / (r * r * r);
  return { x: position.x * scale, y: position.y * scale };
}

export function accelerationMagnitude(radius: number): number {
  const r = Math.max(radius, MIN_RADIUS);
  return GM / (r * r);
}

/** Speed for a circular orbit at a given radius. */
export function circularSpeed(radius: number): number {
  return Math.sqrt(GM / Math.max(radius, MIN_RADIUS));
}

/** Speed needed to escape completely from a given radius. */
export function escapeSpeed(radius: number): number {
  return Math.sqrt((2 * GM) / Math.max(radius, MIN_RADIUS));
}

/** Fired horizontally from the mountaintop, straight above Earth's center. */
export function launchState(speed: number): BodyState {
  return {
    position: { x: 0, y: EARTH_RADIUS + MOUNTAIN_HEIGHT },
    velocity: { x: clampLaunchSpeed(speed), y: 0 },
  };
}

/** Energy per unit mass: negative means bound to Earth. */
export function specificEnergy(body: BodyState): number {
  const v2 = body.velocity.x ** 2 + body.velocity.y ** 2;
  return v2 / 2 - GM / radiusOf(body.position);
}

/** Orbit shape: 0 is a circle, between 0 and 1 an ellipse, 1 or more an open path. */
export function eccentricity(body: BodyState): number {
  const { position: p, velocity: v } = body;
  const r = radiusOf(p);
  const v2 = v.x ** 2 + v.y ** 2;
  const rv = p.x * v.x + p.y * v.y;
  const ex = ((v2 - GM / r) * p.x - rv * v.x) / GM;
  const ey = ((v2 - GM / r) * p.y - rv * v.y) / GM;
  return Math.hypot(ex, ey);
}

/** Closest approach to Earth's center on the conic through this state. */
export function periapsis(body: BodyState): number {
  const energy = specificEnergy(body);
  const e = eccentricity(body);
  if (energy >= 0) {
    // Open path: periapsis from angular momentum, p = h²/GM, r_p = p / (1 + e).
    const h = body.position.x * body.velocity.y - body.position.y * body.velocity.x;
    return (h * h) / GM / (1 + e);
  }
  const a = -GM / (2 * energy);
  return a * (1 - e);
}

/** Predict a shot's fate from its launch state alone (no integration). */
export function predictOutcome(speed: number): Outcome {
  const body = launchState(speed);
  if (specificEnergy(body) >= 0) return "escapes";
  return periapsis(body) < EARTH_RADIUS ? "lands" : "orbits";
}

/** Orbital period for a bound state (Kepler's third law), or Infinity if unbound. */
export function orbitalPeriod(body: BodyState): number {
  const energy = specificEnergy(body);
  if (energy >= 0) return Number.POSITIVE_INFINITY;
  const a = -GM / (2 * energy);
  return 2 * Math.PI * Math.sqrt((a * a * a) / GM);
}

/** One velocity-Verlet step (time-reversible, keeps orbits closed). */
export function step(body: BodyState, dt: number): BodyState {
  const a0 = gravity(body.position);
  const position = {
    x: body.position.x + body.velocity.x * dt + 0.5 * a0.x * dt * dt,
    y: body.position.y + body.velocity.y * dt + 0.5 * a0.y * dt * dt,
  };
  const a1 = gravity(position);
  return {
    position,
    velocity: {
      x: body.velocity.x + 0.5 * (a0.x + a1.x) * dt,
      y: body.velocity.y + 0.5 * (a0.y + a1.y) * dt,
    },
  };
}

export function fire(speed: number): Shot {
  return { body: launchState(speed), time: 0, status: "flying" };
}

/**
 * Advance a shot by dt, in substeps no larger than MAX_SUBSTEP so the result
 * does not depend on frame rate. Stops on landing (placing the ball on the
 * surface) or on leaving the scene.
 */
export function advanceShot(shot: Shot, dt: number): Shot {
  if (shot.status !== "flying" || !Number.isFinite(dt) || dt <= 0) return shot;
  const steps = Math.ceil(dt / MAX_SUBSTEP);
  const h = dt / steps;
  let body = shot.body;
  let time = shot.time;
  for (let i = 0; i < steps; i++) {
    body = step(body, h);
    time += h;
    const r = radiusOf(body.position);
    if (r <= EARTH_RADIUS) {
      const k = EARTH_RADIUS / r;
      return {
        body: { position: { x: body.position.x * k, y: body.position.y * k }, velocity: { x: 0, y: 0 } },
        time,
        status: "landed",
      };
    }
    if (r >= ESCAPE_RADIUS) return { body, time, status: "escaped" };
  }
  return { body, time, status: "flying" };
}

/** Data the module's challenges are judged on: the most recent shot fired. */
export interface CannonballSnapshot {
  readonly launchSpeed: number;
  readonly outcome: Outcome;
  readonly eccentricity: number;
}

export function cannonballSnapshot(speed: number): CannonballSnapshot {
  const v = clampLaunchSpeed(speed);
  return { launchSpeed: v, outcome: predictOutcome(v), eccentricity: eccentricity(launchState(v)) };
}

/** Moon's distance in Earth radii, as Newton used it (about 60). */
export const MOON_DISTANCE = 60;

/**
 * Newton's Moon test: how much weaker gravity is at the Moon than at the
 * surface, if it weakens with the square of distance.
 */
export function moonTestRatio(moonDistance = MOON_DISTANCE): number {
  return accelerationMagnitude(moonDistance) / accelerationMagnitude(EARTH_RADIUS);
}
