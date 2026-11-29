/**
 * Waves, frequency, and wavelength. Pure TypeScript: no DOM or React.
 *
 * Part one uses a rope-sized wave (meters and seconds) to find that
 * speed = frequency × wavelength. Part two locks the speed to light's and
 * places the wavelength on the electromagnetic spectrum.
 */

export const SPEED_OF_LIGHT = 299_792_458;
export const TARGET_ROPE_SPEED = 2;
export const MIN_ROPE_VALUE = 0.2;
export const MAX_ROPE_VALUE = 4;

export const MIN_LOG_WAVELENGTH = -12;
export const MAX_LOG_WAVELENGTH = 3;

export function waveSpeed(frequency: number, wavelength: number): number {
  if (!Number.isFinite(frequency) || !Number.isFinite(wavelength)) return 0;
  return Math.max(frequency, 0) * Math.max(wavelength, 0);
}

/** Displacement of a traveling wave at position x and time t (amplitude 1). */
export function displacement(frequency: number, wavelength: number, x: number, t: number): number {
  if (!(wavelength > 0) || !Number.isFinite(frequency)) return 0;
  return Math.sin(2 * Math.PI * (x / wavelength - frequency * t));
}

export function lightFrequency(wavelengthMeters: number): number {
  return wavelengthMeters > 0 ? SPEED_OF_LIGHT / wavelengthMeters : Number.POSITIVE_INFINITY;
}

export type Band = "gamma" | "x-ray" | "ultraviolet" | "visible" | "infrared" | "microwave" | "radio";

/** Approximate band edges (meters); real boundaries are conventions, not sharp lines. */
export const BANDS: readonly { readonly band: Band; readonly name: string; readonly maxWavelength: number }[] = [
  { band: "gamma", name: "Gamma rays", maxWavelength: 1e-11 },
  { band: "x-ray", name: "X-rays", maxWavelength: 1e-8 },
  { band: "ultraviolet", name: "Ultraviolet", maxWavelength: 380e-9 },
  { band: "visible", name: "Visible light", maxWavelength: 750e-9 },
  { band: "infrared", name: "Infrared", maxWavelength: 1e-3 },
  { band: "microwave", name: "Microwaves", maxWavelength: 0.1 },
  { band: "radio", name: "Radio", maxWavelength: Number.POSITIVE_INFINITY },
];

export function bandOf(wavelengthMeters: number): (typeof BANDS)[number] {
  const w = Number.isFinite(wavelengthMeters) ? wavelengthMeters : 0;
  return BANDS.find((b) => w < b.maxWavelength) ?? BANDS[BANDS.length - 1]!;
}

export type WavesMode = "rope" | "light";

/** Data the Math Forge challenges are judged on. */
export interface WavesSnapshot {
  readonly mode: WavesMode;
  readonly ropeSpeed: number;
  readonly lightWavelength: number;
}
