/**
 * Authoritative content schema for Gedanken.
 *
 * ModuleConfig describes a main-track physics module (one thinker, one era).
 * MathForgeConfig describes an optional side quest that a module triggers
 * at an authored bottleneck. Fields marked "required when complete" may be
 * omitted while status is "draft"; validateContent() enforces them once a
 * module or Math Forge is marked complete.
 */

export type ContentStatus = "draft" | "complete";

export type Era =
  | "copernicus"
  | "galileo"
  | "kepler"
  | "newton"
  | "maxwell"
  | "planck"
  | "einstein";

export type ModuleId =
  | "copernicus"
  | "galileo"
  | "kepler"
  | "newton"
  | "maxwell"
  | "planck"
  | "einstein-special-relativity"
  | "einstein-general-relativity";

export type MathForgeId =
  | "circle-geometry"
  | "vectors"
  | "conics"
  | "derivatives"
  | "integrals"
  | "waves"
  | "discrete-sums"
  | "lorentz-geometry"
  | "curvature";

/** The three-step module arc (Rule 1). */
export type StepId = "puzzle" | "experiment" | "breakthrough";

export const STEP_ORDER: readonly StepId[] = ["puzzle", "experiment", "breakthrough"];

export interface YearRange {
  readonly start: number;
  /** Omit for a single year. */
  readonly end?: number;
}

/**
 * A guided mini-challenge. The completion predicate runs over a typed
 * simulation snapshot so it can be unit tested without any UI.
 *
 * isComplete uses method syntax on purpose: it keeps a challenge typed to a
 * specific snapshot assignable to the registry's ModuleConfig<unknown>.
 */
export interface Challenge<Snapshot = unknown> {
  readonly id: string;
  /** Plain-English goal shown to the learner, e.g. "Make the moving clock tick half as fast." */
  readonly goal: string;
  /** The step in which the challenge is offered. */
  readonly step: StepId;
  isComplete(snapshot: Snapshot): boolean;
}

/** One authored point where the MathForgePrompt badge appears (Rule 2). */
export interface MathForgeTrigger {
  readonly sideQuestId: MathForgeId;
  /** Step in which the badge appears. */
  readonly step: StepId;
  /** Optional challenge whose bottleneck motivates the side quest. */
  readonly challengeId?: string;
  /** The physical bottleneck, phrased as a question. */
  readonly bottleneck: string;
}

/** A popular myth paired with what the historical record supports (Rule 4). */
export interface MythVsRecord {
  readonly myth: string;
  readonly record: string;
  /** Citations for non-obvious claims. */
  readonly sources: readonly string[];
}

/** One-line plain-English framing for each step of the arc. */
export type StepSummaries = Readonly<Record<StepId, string>>;

export interface ModuleConfig<Snapshot = unknown> {
  readonly kind: "module";
  readonly id: ModuleId;
  readonly era: Era;
  readonly thinker: string;
  readonly title: string;
  readonly years: YearRange;
  readonly status: ContentStatus;
  /** Next module in the single chronological chain; null only for the final module. */
  readonly nextModuleId: ModuleId | null;

  /** Required when complete. Exactly one plain-English sentence. */
  readonly takeaway?: string;
  /**
   * Required when complete, except for the final module. One sentence on what
   * this module established, shown as a catch-up note to learners who skip it.
   */
  readonly recap?: string;
  /**
   * Optional one-sentence bridge shown above the puzzle line on the puzzle
   * step (e.g. special relativity's "1905, the miracle year" opening).
   */
  readonly opening?: string;
  /** Required when complete. */
  readonly steps?: StepSummaries;
  /** Required when complete: 1–2 challenges. */
  readonly challenges?: readonly Challenge<Snapshot>[];
  /** Required when complete: at least one trigger. */
  readonly mathForgeTriggers?: readonly MathForgeTrigger[];
  /** Required when complete. */
  readonly cliffhangerPrompt?: string;
  /**
   * Required when complete, except for the final module. A later module in
   * the chain (not necessarily the next one) that resolves the cliffhanger.
   */
  readonly cliffhangerResolvedBy?: ModuleId;
  /** Required when complete. Long-form Markdown, imported via ?raw. */
  readonly deepDive?: string;
  readonly mythVsRecord?: readonly MythVsRecord[];
}

export interface MathForgeConfig<Snapshot = unknown> {
  readonly kind: "math-forge";
  readonly id: MathForgeId;
  readonly title: string;
  /** The module this side quest belongs to. */
  readonly moduleId: ModuleId;
  readonly status: ContentStatus;

  /** Required when complete. Exactly one plain-English sentence. */
  readonly takeaway?: string;
  /** Required when complete: at least one challenge. */
  readonly challenges?: readonly Challenge<Snapshot>[];
  /** Optional long-form Markdown, imported via ?raw. */
  readonly deepDive?: string;
}

export interface ContentGraph {
  readonly modules: readonly ModuleConfig[];
  readonly mathForges: readonly MathForgeConfig[];
}
