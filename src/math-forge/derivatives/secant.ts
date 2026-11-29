/**
 * Zooming into tangents: the average speed between two moments (a secant
 * line's slope) approaches the speed at one instant (the tangent's slope) as
 * the gap between the moments shrinks. Pure TypeScript: no DOM or React.
 *
 * Units are real ones: meters and seconds, with a dropped apple.
 */

export const G = 9.8;

/** Time window shown on the graph, in seconds. */
export const T_MAX = 3;

/** Gaps (seconds) the learner can choose: 0 is allowed so the 0 ÷ 0 wall can be shown. */
export const MAX_GAP = 1;
export const MIN_NONZERO_GAP = 0.001;

/** Distance fallen after t seconds. */
export function fallen(t: number): number {
  return 0.5 * G * t * t;
}

/** Speed at the instant t, the answer the secant is closing in on. */
export function instantSpeed(t: number): number {
  return G * t;
}

export type SecantResult =
  | { readonly ok: true; readonly slope: number }
  | { readonly ok: false; readonly reason: "zero-gap" };

/**
 * Average speed between t and t + gap: distance covered ÷ time taken. A gap
 * of exactly zero is 0 ÷ 0, which has no answer, so it is reported rather than
 * returning NaN.
 */
export function secantSlope(f: (t: number) => number, t: number, gap: number): SecantResult {
  if (gap === 0 || !Number.isFinite(gap) || !Number.isFinite(t)) return { ok: false, reason: "zero-gap" };
  return { ok: true, slope: (f(t + gap) - f(t)) / gap };
}

/**
 * Map a slider position (0 to 100) to a gap on a logarithmic scale, so every
 * arrow-key press shrinks the gap by the same factor: 0 → no gap, 1 → 0.001 s,
 * 100 → 1 s.
 */
export function gapFromSlider(position: number): number {
  if (!Number.isFinite(position) || position <= 0) return 0;
  const p = Math.min(position, 100);
  return MIN_NONZERO_GAP * Math.pow(MAX_GAP / MIN_NONZERO_GAP, (p - 1) / 99);
}

export function clampMoment(t: number): number {
  if (!Number.isFinite(t)) return 0;
  return Math.min(Math.max(t, 0), T_MAX - MAX_GAP);
}

/** Data the Math Forge challenge is judged on. */
export interface SecantSnapshot {
  readonly moment: number;
  readonly gap: number;
  /** Undefined when the gap is zero (0 ÷ 0). */
  readonly secantSlope: number | undefined;
  readonly tangentSlope: number;
}

export function secantSnapshot(moment: number, gap: number): SecantSnapshot {
  const t = clampMoment(moment);
  const result = secantSlope(fallen, t, gap);
  return {
    moment: t,
    gap,
    secantSlope: result.ok ? result.slope : undefined,
    tangentSlope: instantSpeed(t),
  };
}

/** Relative difference between secant and tangent, or undefined when either is unusable. */
export function slopeError(snapshot: SecantSnapshot): number | undefined {
  if (snapshot.secantSlope === undefined || snapshot.tangentSlope === 0) return undefined;
  return Math.abs(snapshot.secantSlope - snapshot.tangentSlope) / Math.abs(snapshot.tangentSlope);
}
