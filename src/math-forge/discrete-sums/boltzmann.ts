/**
 * Boltzmann weighting and the average energy of one wave (mode).
 * Pure TypeScript: no DOM or React. Energies are in units of the typical
 * heat energy kT, so temperature itself sets the unit.
 *
 * Boltzmann's rule: an energy E is e^(−E) as likely as zero energy, so each
 * extra unit of cost cuts the odds by a factor of e ≈ 2.7.
 */

export const MIN_CHUNK = 0.05;
export const MAX_CHUNK = 6;

/** Relative likelihood of having energy E (in units of kT). */
export function boltzmannWeight(energy: number): number {
  if (!Number.isFinite(energy)) return energy > 0 ? 0 : 1;
  if (energy <= 0) return 1;
  return energy > 700 ? 0 : Math.exp(-energy);
}

/**
 * Average energy when any amount is allowed: weight each energy by
 * e^(−E) and average. The answer is exactly 1 typical energy: equipartition.
 */
export function smoothAverage(): number {
  return 1;
}

export function clampChunk(chunk: number): number {
  if (Number.isNaN(chunk)) return MIN_CHUNK;
  return Math.min(Math.max(chunk, MIN_CHUNK), MAX_CHUNK);
}

/**
 * Average energy when energy comes only in whole chunks (0, ε, 2ε, …),
 * computed as a discrete weighted sum over the ladder of levels.
 */
export function chunkedAverage(chunk: number): number {
  const eps = clampChunk(chunk);
  let weighted = 0;
  let total = 0;
  for (let n = 0; n < 100000; n++) {
    const w = boltzmannWeight(n * eps);
    if (w < 1e-16 && n > 0) break;
    weighted += n * eps * w;
    total += w;
  }
  return total > 0 ? weighted / total : 0;
}

/** Probability of each of the first `levels` rungs of the ladder. */
export function levelProbabilities(chunk: number, levels: number): number[] {
  const eps = clampChunk(chunk);
  const normalizer = 1 / (1 - Math.exp(-eps));
  return Array.from({ length: Math.max(0, Math.floor(levels)) }, (_, n) => boltzmannWeight(n * eps) / normalizer);
}

/** Data the Math Forge challenges are judged on. */
export interface DiscreteSumsSnapshot {
  readonly chunk: number;
  /** Chunked average as a share of the smooth average. */
  readonly averageShare: number;
}
