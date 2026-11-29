/**
 * Building a parabola from two motions: steady sideways, accelerating down.
 * Pure TypeScript: no DOM or React. Units: meters and seconds; the origin is
 * the foot of the launch point, x along the ground and y up.
 */

import { G } from "../../physics/galileo/ship";

export const LAUNCH_HEIGHT = 20;
export const MAX_SIDEWAYS_SPEED = 15;
export const TARGET_DISTANCE = 18;
/** Time between the dots that mark equal moments. */
export const TICK = 0.25;

export interface Vector {
  readonly x: number;
  readonly y: number;
}

export function clampSidewaysSpeed(speed: number): number {
  if (Number.isNaN(speed)) return 0;
  return Math.min(Math.max(speed, 0), MAX_SIDEWAYS_SPEED);
}

export function flightTime(): number {
  return Math.sqrt((2 * LAUNCH_HEIGHT) / G);
}

/** Position after t seconds (t is clamped to the flight). */
export function positionAt(sidewaysSpeed: number, t: number): Vector {
  const s = Math.min(Math.max(Number.isFinite(t) ? t : 0, 0), flightTime());
  return { x: clampSidewaysSpeed(sidewaysSpeed) * s, y: LAUNCH_HEIGHT - 0.5 * G * s * s };
}

/** Velocity after t seconds: the sideways part never changes; the downward part grows. */
export function velocityAt(sidewaysSpeed: number, t: number): Vector {
  const s = Math.min(Math.max(Number.isFinite(t) ? t : 0, 0), flightTime());
  return { x: clampSidewaysSpeed(sidewaysSpeed), y: -G * s };
}

/** Positions at each tick until landing (including the landing point). */
export function tickPositions(sidewaysSpeed: number): Vector[] {
  const count = Math.floor(flightTime() / TICK);
  const points = Array.from({ length: count + 1 }, (_, k) => positionAt(sidewaysSpeed, k * TICK));
  points.push(positionAt(sidewaysSpeed, flightTime()));
  return points;
}

/** How far it falls during each successive tick, in units of the first tick's fall: 1, 3, 5, 7, … */
export function fallRatios(ticks: number): number[] {
  const first = 0.5 * G * TICK * TICK;
  return Array.from({ length: Math.max(0, Math.floor(ticks)) }, (_, k) => {
    const before = 0.5 * G * (k * TICK) ** 2;
    const after = 0.5 * G * ((k + 1) * TICK) ** 2;
    return (after - before) / first;
  });
}

export function landingDistance(sidewaysSpeed: number): number {
  return clampSidewaysSpeed(sidewaysSpeed) * flightTime();
}

/** Data the Math Forge challenge is judged on. */
export interface ProjectileSnapshot {
  readonly sidewaysSpeed: number;
  readonly landing: number;
  readonly target: number;
}

export function projectileSnapshot(sidewaysSpeed: number): ProjectileSnapshot {
  return { sidewaysSpeed: clampSidewaysSpeed(sidewaysSpeed), landing: landingDistance(sidewaysSpeed), target: TARGET_DISTANCE };
}
