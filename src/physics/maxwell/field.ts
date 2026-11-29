/**
 * Field lines of a charge that can be jolted or shaken. Pure TypeScript.
 *
 * Units are scaled so the spreading disturbance is visible: distance in
 * "squares" and time in seconds, with the disturbance moving at
 * WAVE_SPEED squares per second. (Real light covers 300,000 km per second.)
 *
 * Model: the field at distance r from the charge still points away from
 * where the charge was at the earlier time t − r/c, because news of any
 * change travels outward at c. This is J. J. Thomson's simplified picture
 * for a slowly moving charge; the full fields of fast charges are more
 * complicated, but the kinks travel the same way.
 */

export const WAVE_SPEED = 1;
export const SPEED_OF_LIGHT_KM_S = 299_792.458;

export type Motion = (t: number) => number;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** When news of something that happened at `eventTime` reaches distance `distance`. */
export function arrivalTime(eventTime: number, distance: number): number {
  return eventTime + Math.max(distance, 0) / WAVE_SPEED;
}

/** Where the charge was when the field now at distance r was "sent". */
export function retardedPosition(motion: Motion, now: number, r: number): number {
  const x = motion(now - Math.max(r, 0) / WAVE_SPEED);
  return Number.isFinite(x) ? x : 0;
}

/**
 * Points along one field line, leaving the charge at `angle` (radians).
 * Each point at radius r is placed r away from the retarded position, so a
 * sudden move shows up as a kink that spreads outward at the wave speed.
 */
export function fieldLine(motion: Motion, now: number, angle: number, maxRadius: number, steps = 160): Point[] {
  const count = Math.max(2, Math.floor(steps));
  return Array.from({ length: count + 1 }, (_, i) => {
    const r = (maxRadius * i) / count;
    const origin = retardedPosition(motion, now, r);
    return { x: origin + r * Math.cos(angle), y: r * Math.sin(angle) };
  });
}

/**
 * Smooth one-time jolt: the charge slides by `distance` over `duration`
 * seconds starting at `start` (a smoothstep, so the kink has a clean shape).
 */
export function joltMotion(start: number, distance: number, duration = 0.25): Motion {
  return (t) => {
    const u = Math.min(Math.max((t - start) / duration, 0), 1);
    return distance * u * u * (3 - 2 * u);
  };
}

/** Steady shaking that starts at `start`. */
export function shakeMotion(start: number, amplitude: number, frequency: number): Motion {
  return (t) => (t < start ? 0 : amplitude * Math.sin(2 * Math.PI * frequency * (t - start)));
}

/** Crest-to-crest spacing of the ripples sent out by shaking at `frequency`. */
export function wavelength(frequency: number): number {
  return frequency > 0 && Number.isFinite(frequency) ? WAVE_SPEED / frequency : Number.POSITIVE_INFINITY;
}

/**
 * Relative strength of the sideways ripple sent out in direction `angle`,
 * measured from the line of shaking: strongest at right angles, zero along it.
 */
export function rippleStrength(angle: number): number {
  return Math.abs(Math.sin(angle));
}

/** Data the module's challenges are judged on. */
export interface MaxwellSnapshot {
  readonly detectorReached: boolean;
  /** Lowest and highest shaking frequencies tried, in shakes per second. */
  readonly frequencyRange: readonly [number, number] | undefined;
}

export interface Sample {
  readonly t: number;
  readonly x: number;
}

/**
 * Turn recorded (time, position) samples, oldest first, into a Motion by
 * straight-line interpolation. Before the first sample the charge is where
 * it was first seen; after the last, where it was last seen.
 */
export function historyMotion(samples: readonly Sample[]): Motion {
  return (t) => {
    if (samples.length === 0 || !Number.isFinite(t)) return samples[0]?.x ?? 0;
    const first = samples[0]!;
    const last = samples[samples.length - 1]!;
    if (t <= first.t) return first.x;
    if (t >= last.t) return last.x;
    let lo = 0;
    let hi = samples.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid]!.t <= t) lo = mid;
      else hi = mid;
    }
    const a = samples[lo]!;
    const b = samples[hi]!;
    const u = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
    return a.x + (b.x - a.x) * u;
  };
}
