import { describe, expect, it } from "vitest";
import { createAppStore } from "../store";

describe("app store", () => {
  it("starts on the puzzle step with formulas hidden", () => {
    const state = createAppStore("copernicus").getState();
    expect(state.currentModuleId).toBe("copernicus");
    expect(state.activeStep).toBe("puzzle");
    expect(state.settings.showFormulas).toBe(false);
    expect(state.playbackMode).toBe("playing");
  });

  it("resets the step and closes any Math Forge when changing module", () => {
    const store = createAppStore("copernicus");
    store.getState().setStep("breakthrough");
    store.getState().openMathForge("circle-geometry");
    store.getState().goToModule("galileo");
    const state = store.getState();
    expect(state.activeStep).toBe("puzzle");
    expect(state.activeMathForgeId).toBeNull();
    expect(state.visitedModuleIds).toEqual(["copernicus", "galileo"]);
  });

  it("records visited modules once", () => {
    const store = createAppStore("copernicus");
    store.getState().goToModule("galileo");
    store.getState().goToModule("copernicus");
    store.getState().goToModule("galileo");
    expect(store.getState().visitedModuleIds).toEqual(["copernicus", "galileo"]);
  });

  it("records challenge completion idempotently", () => {
    const store = createAppStore("newton");
    store.getState().completeChallenge("newton", "match-slope");
    store.getState().completeChallenge("newton", "match-slope");
    expect(store.getState().completedChallengeKeys).toEqual(["newton/match-slope"]);
  });
});
