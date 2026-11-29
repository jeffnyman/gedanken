import { create } from "zustand";
import type { MathForgeId, ModuleId, StepId } from "../content/schema";
import type { PlaybackMode } from "../simulations/shared/playback";

/**
 * App-level state only. Per-frame simulation state lives in the pure engines
 * and renderer refs, never here.
 */
export interface AppState {
  readonly currentModuleId: ModuleId;
  readonly activeStep: StepId;
  /** The Math Forge side quest currently open, if any. */
  readonly activeMathForgeId: MathForgeId | null;
  readonly visitedModuleIds: readonly ModuleId[];
  /** Completed challenges, keyed as "<ownerId>/<challengeId>". */
  readonly completedChallengeKeys: readonly string[];
  readonly playbackMode: PlaybackMode;
  readonly settings: {
    /** Under the Hood formulas are hidden by default (Rule 3). */
    readonly showFormulas: boolean;
  };

  goToModule(id: ModuleId): void;
  setStep(step: StepId): void;
  openMathForge(id: MathForgeId): void;
  closeMathForge(): void;
  completeChallenge(ownerId: string, challengeId: string): void;
  setPlaybackMode(mode: PlaybackMode): void;
  setShowFormulas(show: boolean): void;
}

export const challengeKey = (ownerId: string, challengeId: string): string =>
  `${ownerId}/${challengeId}`;

export type AppData = Omit<
  AppState,
  | "goToModule"
  | "setStep"
  | "openMathForge"
  | "closeMathForge"
  | "completeChallenge"
  | "setPlaybackMode"
  | "setShowFormulas"
>;

export const initialAppData = (firstModuleId: ModuleId): AppData => ({
  currentModuleId: firstModuleId,
  activeStep: "puzzle",
  activeMathForgeId: null,
  visitedModuleIds: [firstModuleId],
  completedChallengeKeys: [],
  playbackMode: "playing",
  settings: { showFormulas: false },
});

export const createAppStore = (firstModuleId: ModuleId) =>
  create<AppState>()((set) => ({
    ...initialAppData(firstModuleId),

    goToModule: (id) =>
      set((state) => ({
        currentModuleId: id,
        activeStep: "puzzle",
        activeMathForgeId: null,
        visitedModuleIds: state.visitedModuleIds.includes(id)
          ? state.visitedModuleIds
          : [...state.visitedModuleIds, id],
      })),
    setStep: (step) => set({ activeStep: step }),
    openMathForge: (id) => set({ activeMathForgeId: id }),
    closeMathForge: () => set({ activeMathForgeId: null }),
    completeChallenge: (ownerId, challengeId) =>
      set((state) => {
        const key = challengeKey(ownerId, challengeId);
        return state.completedChallengeKeys.includes(key)
          ? state
          : { completedChallengeKeys: [...state.completedChallengeKeys, key] };
      }),
    setPlaybackMode: (mode) => set({ playbackMode: mode }),
    setShowFormulas: (show) => set((state) => ({ settings: { ...state.settings, showFormulas: show } })),
  }));
