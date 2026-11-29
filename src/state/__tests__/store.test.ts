import { describe, expect, it } from "vitest";
import type { StateStorage } from "zustand/middleware";
import {
  createAppStore,
  initialAppData,
  migrateProgress,
  sanitizeProgress,
  STORAGE_KEY,
  STORAGE_VERSION,
  type KnownIds,
} from "../store";

const known: KnownIds = {
  modules: ["copernicus", "galileo", "newton"],
  mathForges: ["circle-geometry", "derivatives"],
};

function memoryStorage(initial: Record<string, string> = {}): StateStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

const stored = (state: unknown, version = STORAGE_VERSION) => ({
  [STORAGE_KEY]: JSON.stringify({ state, version }),
});

describe("app store", () => {
  it("starts on the puzzle step with formulas hidden", () => {
    const state = createAppStore("copernicus", { known }).getState();
    expect(state.currentModuleId).toBe("copernicus");
    expect(state.activeStep).toBe("puzzle");
    expect(state.settings.showFormulas).toBe(false);
    expect(state.playbackMode).toBe("playing");
  });

  it("resets the step and closes any Math Forge when changing module", () => {
    const store = createAppStore("copernicus", { known });
    store.getState().setStep("breakthrough");
    store.getState().openMathForge("circle-geometry");
    store.getState().goToModule("galileo");
    const state = store.getState();
    expect(state.activeStep).toBe("puzzle");
    expect(state.activeMathForgeId).toBeNull();
    expect(state.visitedModuleIds).toEqual(["galileo"]);
  });

  it("records visited modules, opened Math Forges, and dismissals once", () => {
    const store = createAppStore("copernicus", { known });
    const s = () => store.getState();
    s().goToModule("galileo");
    s().goToModule("copernicus");
    s().goToModule("galileo");
    s().openMathForge("derivatives");
    s().closeMathForge();
    s().openMathForge("derivatives");
    s().dismissRecap("copernicus");
    s().dismissRecap("copernicus");
    expect(s().visitedModuleIds).toEqual(["galileo", "copernicus"]);
    expect(s().openedMathForgeIds).toEqual(["derivatives"]);
    expect(s().dismissedRecapIds).toEqual(["copernicus"]);
  });

  it("starts on the welcome screen with nothing visited", () => {
    const state = createAppStore("copernicus", { known }).getState();
    expect(state.started).toBe(false);
    expect(state.visitedModuleIds).toEqual([]);
  });

  it("opening any era starts the journey", () => {
    const store = createAppStore("copernicus", { known });
    store.getState().goToModule("kepler");
    expect(store.getState().started).toBe(true);
    expect(store.getState().visitedModuleIds).toEqual(["kepler"]);
  });

  it("records challenge completion idempotently", () => {
    const store = createAppStore("newton", { known });
    store.getState().completeChallenge("newton", "match-slope");
    store.getState().completeChallenge("newton", "match-slope");
    expect(store.getState().completedChallengeKeys).toEqual(["newton/match-slope"]);
  });

  it("can start paused, for devices set to reduce motion", () => {
    expect(createAppStore("copernicus", { known, initialPlayback: "paused" }).getState().playbackMode).toBe("paused");
    expect(createAppStore("copernicus", { known }).getState().playbackMode).toBe("playing");
  });

  it("resetProgress leaves session-only playback alone", () => {
    const store = createAppStore("copernicus", { known, initialPlayback: "paused" });
    store.getState().setPlaybackMode("slow-motion");
    store.getState().resetProgress();
    expect(store.getState().playbackMode).toBe("slow-motion");
  });

  it("resetProgress returns to a fresh start", () => {
    const store = createAppStore("copernicus", { known });
    store.getState().goToModule("newton");
    store.getState().completeChallenge("newton", "match-slope");
    store.getState().setShowFormulas(true);
    store.getState().resetProgress();
    const { currentModuleId, visitedModuleIds, started, completedChallengeKeys, settings } = store.getState();
    expect({ currentModuleId, visitedModuleIds, started, completedChallengeKeys, settings }).toEqual({
      currentModuleId: "copernicus",
      visitedModuleIds: [],
      started: false,
      completedChallengeKeys: [],
      settings: { showFormulas: false },
    });
  });
});

describe("persistence", () => {
  it("saves progress but not session-only state", () => {
    const storage = memoryStorage();
    const store = createAppStore("copernicus", { known, storage });
    store.getState().goToModule("newton");
    store.getState().openMathForge("derivatives");
    store.getState().setPlaybackMode("paused");

    const saved = JSON.parse(storage.data[STORAGE_KEY] ?? "{}");
    expect(saved.version).toBe(STORAGE_VERSION);
    expect(saved.state.currentModuleId).toBe("newton");
    expect(saved.state.openedMathForgeIds).toEqual(["derivatives"]);
    expect(saved.state).not.toHaveProperty("playbackMode");
    expect(saved.state).not.toHaveProperty("activeMathForgeId");
  });

  it("restores saved progress into a new store", () => {
    const storage = memoryStorage();
    const first = createAppStore("copernicus", { known, storage });
    first.getState().goToModule("newton");
    first.getState().setStep("experiment");
    first.getState().completeChallenge("newton", "match-slope");

    const second = createAppStore("copernicus", { known, storage }).getState();
    expect(second.currentModuleId).toBe("newton");
    expect(second.activeStep).toBe("experiment");
    expect(second.visitedModuleIds).toEqual(["newton"]);
    expect(second.started).toBe(true);
    expect(second.completedChallengeKeys).toEqual(["newton/match-slope"]);
    expect(second.playbackMode).toBe("playing");
    expect(second.activeMathForgeId).toBeNull();
  });

  it("drops ids that no longer exist in content", () => {
    const storage = memoryStorage(
      stored({
        currentModuleId: "ptolemy",
        activeStep: "experiment",
        visitedModuleIds: ["galileo", "ptolemy"],
        completedChallengeKeys: ["galileo/ship", "ptolemy/epicycle"],
        openedMathForgeIds: ["derivatives", "astrolabe"],
        dismissedRecapIds: ["ptolemy", "copernicus"],
        settings: { showFormulas: true },
      }),
    );
    const state = createAppStore("copernicus", { known, storage }).getState();
    expect(state.currentModuleId).toBe("copernicus");
    expect(state.visitedModuleIds).toEqual(["galileo", "copernicus"]);
    expect(state.completedChallengeKeys).toEqual(["galileo/ship"]);
    expect(state.openedMathForgeIds).toEqual(["derivatives"]);
    expect(state.dismissedRecapIds).toEqual(["copernicus"]);
    expect(state.settings.showFormulas).toBe(true);
  });

  it("starts fresh when stored data is from an unknown version", () => {
    const storage = memoryStorage(stored({ currentModuleId: "newton" }, 99));
    expect(createAppStore("copernicus", { known, storage }).getState().currentModuleId).toBe("copernicus");
  });

  it("starts fresh when stored data is not valid JSON", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: "{not json" });
    expect(createAppStore("copernicus", { known, storage }).getState().currentModuleId).toBe("copernicus");
  });
});

describe("sanitizeProgress", () => {
  const initial = initialAppData("copernicus");

  it.each([null, undefined, 42, "text", []])("falls back to initial progress for %j", (value) => {
    const result = sanitizeProgress(value, known, initial);
    expect(result.currentModuleId).toBe("copernicus");
    expect(result.visitedModuleIds).toEqual([]);
    expect(result.started).toBe(false);
    expect(result.settings.showFormulas).toBe(false);
  });

  it("treats progress saved before the welcome screen existed as already started", () => {
    const result = sanitizeProgress({ currentModuleId: "galileo", visitedModuleIds: ["copernicus", "galileo"] }, known, initial);
    expect(result.started).toBe(true);
    expect(result.visitedModuleIds).toEqual(["copernicus", "galileo"]);
  });

  it("keeps a saved, not-yet-started state on the welcome screen", () => {
    expect(sanitizeProgress({ started: false, visitedModuleIds: [] }, known, initial).started).toBe(false);
  });

  it("rejects an unknown step and wrongly typed fields", () => {
    const result = sanitizeProgress(
      { activeStep: "epilogue", visitedModuleIds: "galileo", settings: { showFormulas: "yes" } },
      known,
      initial,
    );
    expect(result.activeStep).toBe("puzzle");
    expect(result.visitedModuleIds).toEqual([]);
    expect(result.settings.showFormulas).toBe(false);
  });
});

describe("migrateProgress", () => {
  it("passes through the current version and discards others", () => {
    const state = { currentModuleId: "newton" };
    expect(migrateProgress(state, STORAGE_VERSION)).toBe(state);
    expect(migrateProgress(state, 0)).toEqual({});
  });
});
