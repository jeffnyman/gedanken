import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { MathForgeId, ModuleId, StepId } from "../content/schema";
import { STEP_ORDER } from "../content/schema";
import type { PlaybackMode } from "../simulations/shared/playback";
import { challengeKey } from "./progress";

export { challengeKey } from "./progress";

/**
 * App-level state only. Per-frame simulation state lives in the pure engines
 * and renderer refs, never here.
 */
export interface AppData {
  readonly currentModuleId: ModuleId;
  readonly activeStep: StepId;
  /** The Math Forge side quest currently open, if any. Session-only. */
  readonly activeMathForgeId: MathForgeId | null;
  readonly visitedModuleIds: readonly ModuleId[];
  /** False until the learner starts from the welcome screen (or opens any era). */
  readonly started: boolean;
  /** Completed challenges, keyed as "<ownerId>/<challengeId>". */
  readonly completedChallengeKeys: readonly string[];
  /** Math Forges the learner has opened at least once; they can be reopened anytime. */
  readonly openedMathForgeIds: readonly MathForgeId[];
  /** Modules whose catch-up note the learner dismissed. */
  readonly dismissedRecapIds: readonly ModuleId[];
  /** Session-only. */
  readonly playbackMode: PlaybackMode;
  /** Session-only. Incremented by Step Forward; simulations advance one fixed step per increment. */
  readonly stepForwardRequests: number;
  readonly settings: {
    /** Under the Hood formulas are hidden by default (Rule 3). */
    readonly showFormulas: boolean;
  };
}

export interface AppActions {
  goToModule(id: ModuleId): void;
  setStep(step: StepId): void;
  openMathForge(id: MathForgeId): void;
  closeMathForge(): void;
  completeChallenge(ownerId: string, challengeId: string): void;
  dismissRecap(id: ModuleId): void;
  setPlaybackMode(mode: PlaybackMode): void;
  requestStepForward(): void;
  setShowFormulas(show: boolean): void;
  resetProgress(): void;
}

export type AppState = AppData & AppActions;

/** The subset of AppData written to storage. */
export type PersistedProgress = Omit<AppData, "activeMathForgeId" | "playbackMode" | "stepForwardRequests">;

export const STORAGE_KEY = "gedanken-progress";
export const STORAGE_VERSION = 1;

export interface KnownIds {
  readonly modules: readonly ModuleId[];
  readonly mathForges: readonly MathForgeId[];
}

export interface AppStoreOptions {
  /** Ids present in content; stored ids not in this set are dropped on load. */
  readonly known: KnownIds;
  /** Where progress is saved. Omit for an unpersisted store. */
  readonly storage?: StateStorage;
  /** How playback starts each session ("paused" when the device asks for reduced motion). */
  readonly initialPlayback?: PlaybackMode;
}

export const initialAppData = (firstModuleId: ModuleId, playback: PlaybackMode = "playing"): AppData => ({
  currentModuleId: firstModuleId,
  activeStep: "puzzle",
  activeMathForgeId: null,
  visitedModuleIds: [],
  started: false,
  completedChallengeKeys: [],
  openedMathForgeIds: [],
  dismissedRecapIds: [],
  playbackMode: playback,
  stepForwardRequests: 0,
  settings: { showFormulas: false },
});

const addOnce = <T,>(list: readonly T[], item: T): readonly T[] =>
  list.includes(item) ? list : [...list, item];

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((v) => typeof v === "string");

/**
 * Turn whatever was in storage into valid progress. Unknown or malformed
 * fields fall back to the initial value, and ids that no longer exist in
 * content are dropped, so changing content never breaks a returning learner.
 */
export function sanitizeProgress(stored: unknown, known: KnownIds, initial: AppData): PersistedProgress {
  const s = (typeof stored === "object" && stored !== null ? stored : {}) as Record<string, unknown>;
  const moduleIds = new Set<string>(known.modules);
  const forgeIds = new Set<string>(known.mathForges);
  const modules = (v: unknown) => (isStringArray(v) ? v.filter((id): id is ModuleId => moduleIds.has(id)) : []);
  const forges = (v: unknown) => (isStringArray(v) ? v.filter((id): id is MathForgeId => forgeIds.has(id)) : []);

  const currentModuleId =
    typeof s.currentModuleId === "string" && moduleIds.has(s.currentModuleId)
      ? (s.currentModuleId as ModuleId)
      : initial.currentModuleId;
  const activeStep = STEP_ORDER.includes(s.activeStep as StepId) ? (s.activeStep as StepId) : initial.activeStep;
  const settings = (typeof s.settings === "object" && s.settings !== null ? s.settings : {}) as Record<string, unknown>;

  // Progress saved before the welcome screen existed has no `started` flag; any visited era means they had started.
  const visited = modules(s.visitedModuleIds);
  const started = s.started === true || visited.length > 0;

  return {
    currentModuleId,
    activeStep,
    visitedModuleIds: started ? addOnce(visited, currentModuleId) : visited,
    started,
    completedChallengeKeys: isStringArray(s.completedChallengeKeys)
      ? s.completedChallengeKeys.filter((key) => moduleIds.has(key.split("/")[0] ?? "") || forgeIds.has(key.split("/")[0] ?? ""))
      : [],
    openedMathForgeIds: forges(s.openedMathForgeIds),
    dismissedRecapIds: modules(s.dismissedRecapIds),
    settings: {
      showFormulas: typeof settings.showFormulas === "boolean" ? settings.showFormulas : initial.settings.showFormulas,
    },
  };
}

/**
 * Upgrade stored progress from an older version. Version 1 is the first
 * stored shape; anything else is unrecognized and starts fresh.
 */
export function migrateProgress(stored: unknown, version: number): unknown {
  return version === STORAGE_VERSION ? stored : {};
}

export const createAppStore = (firstModuleId: ModuleId, options: AppStoreOptions) => {
  const initial = initialAppData(firstModuleId, options.initialPlayback ?? "playing");

  const actions = (set: (partial: Partial<AppData> | ((state: AppState) => Partial<AppData>)) => void): AppActions => ({
    goToModule: (id) =>
      set((state) => ({
        currentModuleId: id,
        started: true,
        activeStep: "puzzle",
        activeMathForgeId: null,
        visitedModuleIds: addOnce(state.visitedModuleIds, id),
      })),
    setStep: (step) => set({ activeStep: step }),
    openMathForge: (id) =>
      set((state) => ({ activeMathForgeId: id, openedMathForgeIds: addOnce(state.openedMathForgeIds, id) })),
    closeMathForge: () => set({ activeMathForgeId: null }),
    completeChallenge: (ownerId, challengeId) =>
      set((state) => ({ completedChallengeKeys: addOnce(state.completedChallengeKeys, challengeKey(ownerId, challengeId)) })),
    dismissRecap: (id) => set((state) => ({ dismissedRecapIds: addOnce(state.dismissedRecapIds, id) })),
    setPlaybackMode: (mode) => set({ playbackMode: mode }),
    requestStepForward: () => set((state) => ({ stepForwardRequests: state.stepForwardRequests + 1 })),
    setShowFormulas: (show) => set((state) => ({ settings: { ...state.settings, showFormulas: show } })),
    // Playback is session-only, so resetting progress leaves it alone.
    resetProgress: () =>
      set((state) => ({ ...initial, playbackMode: state.playbackMode, stepForwardRequests: state.stepForwardRequests })),
  });

  if (options.storage === undefined) {
    return create<AppState>()((set) => ({ ...initial, ...actions(set) }));
  }

  const storage = options.storage;
  return create<AppState>()(
    persist((set) => ({ ...initial, ...actions(set) }), {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => storage),
      partialize: (state): PersistedProgress => ({
        currentModuleId: state.currentModuleId,
        activeStep: state.activeStep,
        visitedModuleIds: state.visitedModuleIds,
        started: state.started,
        completedChallengeKeys: state.completedChallengeKeys,
        openedMathForgeIds: state.openedMathForgeIds,
        dismissedRecapIds: state.dismissedRecapIds,
        settings: state.settings,
      }),
      migrate: migrateProgress,
      merge: (stored, current) => ({ ...current, ...sanitizeProgress(stored, options.known, initial) }),
    }),
  );
};
