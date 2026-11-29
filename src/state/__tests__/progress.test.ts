import { describe, expect, it } from "vitest";
import type { ModuleConfig, ModuleId } from "../../content/schema";
import { isModuleCompleted, recapText, skippedPredecessor } from "../progress";

const mod = (id: ModuleId, overrides: Partial<ModuleConfig> = {}): ModuleConfig => ({
  kind: "module",
  id,
  era: "newton",
  thinker: `Thinker ${id}`,
  title: `Title ${id}`,
  years: { start: 1600 },
  status: "draft",
  nextModuleId: null,
  ...overrides,
});

const challenge = (id: string) => ({ id, goal: "Goal.", step: "experiment" as const, isComplete: () => true });

describe("isModuleCompleted", () => {
  const complete = mod("newton", { status: "complete", challenges: [challenge("a"), challenge("b")] });

  it("requires every challenge", () => {
    expect(isModuleCompleted(complete, ["newton/a"])).toBe(false);
    expect(isModuleCompleted(complete, ["newton/a", "newton/b"])).toBe(true);
  });

  it("does not count another module's challenge with the same id", () => {
    expect(isModuleCompleted(complete, ["galileo/a", "galileo/b"])).toBe(false);
  });

  it("never marks a draft or challenge-free module completed", () => {
    expect(isModuleCompleted(mod("newton", { challenges: [challenge("a")] }), ["newton/a"])).toBe(false);
    expect(isModuleCompleted(mod("newton", { status: "complete" }), [])).toBe(false);
  });
});

describe("skippedPredecessor", () => {
  const timeline = [mod("copernicus"), mod("galileo"), mod("kepler")];

  it("returns the previous module when it was never visited", () => {
    expect(skippedPredecessor(timeline, "kepler", ["copernicus", "kepler"], [])?.id).toBe("galileo");
  });

  it("returns nothing once the previous module was visited", () => {
    expect(skippedPredecessor(timeline, "kepler", ["galileo", "kepler"], [])).toBeUndefined();
  });

  it("returns nothing once the note was dismissed", () => {
    expect(skippedPredecessor(timeline, "kepler", ["kepler"], ["galileo"])).toBeUndefined();
  });

  it("returns nothing for the first module", () => {
    expect(skippedPredecessor(timeline, "copernicus", [], [])).toBeUndefined();
  });
});

describe("recapText", () => {
  it("uses the authored recap", () => {
    expect(recapText(mod("maxwell", { recap: "Maxwell showed light is an electromagnetic wave." }))).toBe(
      "Maxwell showed light is an electromagnetic wave.",
    );
  });

  it("falls back to thinker and title for drafts", () => {
    expect(recapText(mod("maxwell"))).toBe("Thinker maxwell: Title maxwell.");
  });
});
