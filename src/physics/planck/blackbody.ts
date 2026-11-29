/**
 * Glow of a hot object (blackbody radiation), classical versus Planck.
 * Pure TypeScript: no DOM or React.
 *
 * Internally everything is expressed through x = hν / kT: how many times one
 * energy chunk at frequency ν exceeds the typical heat energy kT. Exponentials
 * are guarded so nothing returns NaN or Infinity.
 */

/** h / k in kelvin-seconds: x = H_OVER_K · ν / T. */
export const H_OVER_K = 4.799243e-11;
/** Wien's peak: the glow (per unit frequency) is brightest where x ≈ 2.821. */
export const WIEN_PEAK_X = 2.821439;

export const MIN_TEMPERATURE = 1000;
export const MAX_TEMPERATURE = 10000;

export function clampTemperature(kelvin: number): number {
  if (Number.isNaN(kelvin)) return MIN_TEMPERATURE;
  return Math.min(Math.max(kelvin, MIN_TEMPERATURE), MAX_TEMPERATURE);
}

/** x = hν / kT for a frequency (Hz) and temperature (K). */
export function chunkRatio(frequency: number, kelvin: number): number {
  if (!Number.isFinite(frequency) || frequency <= 0) return 0;
  return (H_OVER_K * frequency) / clampTemperature(kelvin);
}

/**
 * Average energy of one wave (mode), as a share of the classical amount kT.
 * Classical physics gives every mode exactly 1. With chunks of size hν, the
 * share is x / (e^x − 1): near 1 for cheap chunks, nearly 0 for costly ones.
 */
export function modeShare(x: number): number {
  if (!Number.isFinite(x)) return x > 0 ? 0 : 1;
  if (x <= 1e-9) return 1;
  if (x > 700) return 0;
  return x / Math.expm1(x);
}

/**
 * Brightness at one frequency, in relative units: (number of modes ∝ ν²) ×
 * (energy per mode). Classical uses a share of 1 for every mode.
 */
export function brightness(frequency: number, kelvin: number, quantized: boolean): number {
  if (!Number.isFinite(frequency) || frequency <= 0) return 0;
  const t = clampTemperature(kelvin);
  const nu = frequency / 1e14;
  const share = quantized ? modeShare(chunkRatio(frequency, t)) : 1;
  return nu * nu * (t / 1000) * share;
}

/** Frequency (Hz) where the quantized glow is brightest. Grows in step with temperature. */
export function peakFrequency(kelvin: number): number {
  return (WIEN_PEAK_X * clampTemperature(kelvin)) / H_OVER_K;
}

/** Total glow relative to the glow at 1000 K (Stefan–Boltzmann: ∝ T⁴). */
export function relativeTotalGlow(kelvin: number): number {
  return (clampTemperature(kelvin) / 1000) ** 4;
}

/** Plain-English look of the glow, paired with an approximate display color. */
export function glowAppearance(kelvin: number): { readonly name: string; readonly color: string } {
  const t = clampTemperature(kelvin);
  if (t < 1500) return { name: "a dull red", color: "#b91c1c" };
  if (t < 2500) return { name: "orange", color: "#f97316" };
  if (t < 3500) return { name: "yellow-orange", color: "#fbbf24" };
  if (t < 5000) return { name: "pale yellow", color: "#fde68a" };
  if (t < 7000) return { name: "white", color: "#f8fafc" };
  return { name: "bluish white", color: "#bfdbfe" };
}

/** Data the module's challenges are judged on. */
export interface PlanckSnapshot {
  readonly quantized: boolean;
  /** Energy share of a mode at the probe frequency (1 = the classical amount). */
  readonly probeShare: number;
}
