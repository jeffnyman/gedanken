/**
 * Light-clock engine for special relativity, in natural units: c = 1 and the
 * clock's mirror separation L = 1. A light pulse bouncing up and down takes
 * 2 time units per tick in the clock's own frame.
 *
 * Pure TypeScript: no DOM or React.
 */

/** Relativistic speeds are clamped here so the Lorentz factor stays finite. */
export const MAX_SPEED = 0.995;

/** Round trip of the light pulse (bottom -> top -> bottom) in the clock's own frame. */
export const TICK_DURATION = 2;

/** Speed as a fraction of c, clamped to [0, MAX_SPEED]. Direction does not matter; NaN becomes 0. */
export function clampSpeed(speed: number): number {
  if (Number.isNaN(speed)) return 0;
  return Math.min(Math.abs(speed), MAX_SPEED);
}

/** How many times slower a clock moving at `speed` ticks, as seen from rest. Always >= 1 and finite. */
export function lorentzFactor(speed: number): number {
  const v = clampSpeed(speed);
  return 1 / Math.sqrt(1 - v * v);
}

/** The speed that produces a given Lorentz factor (inverse of lorentzFactor), clamped to MAX_SPEED. */
export function speedForLorentzFactor(gamma: number): number {
  if (!Number.isFinite(gamma)) return Number.isNaN(gamma) ? 0 : MAX_SPEED;
  if (gamma <= 1) return 0;
  return clampSpeed(Math.sqrt(1 - 1 / (gamma * gamma)));
}

/**
 * Height of the light pulse (0 = bottom mirror, 1 = top mirror) after a given
 * time on the clock's own face. Starts at the bottom mirror.
 */
export function pulseHeight(clockTime: number): number {
  if (!Number.isFinite(clockTime)) return 0;
  const phase = ((clockTime % TICK_DURATION) + TICK_DURATION) % TICK_DURATION;
  return 1 - Math.abs(phase - 1);
}

/** Completed ticks after a given time on the clock's own face. */
export function tickCount(clockTime: number): number {
  if (!Number.isFinite(clockTime) || clockTime <= 0) return 0;
  return Math.floor(clockTime / TICK_DURATION);
}

/**
 * State of the experiment: a clock at rest and an identical clock on a ship.
 * labTime is time for the observer at rest (the resting clock's own time);
 * shipTime is time on the moving clock's own face.
 */
export interface LightClockState {
  readonly labTime: number;
  readonly shipTime: number;
  /** Distance the ship has traveled, in units of L. */
  readonly shipPosition: number;
}

export const initialLightClockState: LightClockState = { labTime: 0, shipTime: 0, shipPosition: 0 };

/**
 * Advance by dt units of lab time at the given ship speed. The moving clock's
 * time is accumulated step by step, so changing speed mid-run never makes its
 * reading jump.
 */
export function advanceLightClock(state: LightClockState, dt: number, speed: number): LightClockState {
  if (!Number.isFinite(dt) || dt <= 0) return state;
  const v = clampSpeed(speed);
  return {
    labTime: state.labTime + dt,
    shipTime: state.shipTime + dt / lorentzFactor(v),
    shipPosition: state.shipPosition + v * dt,
  };
}

/**
 * The classical (absolute-time) prediction: if the moving clock ticked at the
 * same rate as the resting one, its light pulse would cover the slanted path
 * at this multiple of c. Above 1 means faster than light, which Maxwell forbids.
 */
export function classicalPulseSpeed(speed: number): number {
  const v = clampSpeed(speed);
  return Math.sqrt(1 + v * v);
}

/** Data the module's challenges are judged on. */
export interface LightClockSnapshot {
  /** Ship speed as a fraction of c, already clamped. */
  readonly speed: number;
  readonly lorentzFactor: number;
}

export function lightClockSnapshot(speed: number): LightClockSnapshot {
  const v = clampSpeed(speed);
  return { speed: v, lorentzFactor: lorentzFactor(v) };
}
