import { describe, expect, it } from "vitest";
import { content } from "..";
import { maxwell, waves } from "../maxwell";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("maxwell challenges", () => {
  const detector = challenge(maxwell.challenges, "detector");
  const bunch = challenge(maxwell.challenges, "bunch-ripples");

  it("detector completes once the news arrives", () => {
    expect(detector.isComplete({ detectorReached: true, frequencyRange: undefined })).toBe(true);
    expect(detector.isComplete({ detectorReached: false, frequencyRange: undefined })).toBe(false);
  });

  it("bunch-ripples needs at least a doubling of the shaking rate", () => {
    expect(bunch.isComplete({ detectorReached: false, frequencyRange: undefined })).toBe(false);
    expect(bunch.isComplete({ detectorReached: false, frequencyRange: [0.5, 0.9] })).toBe(false);
    expect(bunch.isComplete({ detectorReached: false, frequencyRange: [0.5, 1] })).toBe(true);
  });
});

describe("waves challenges", () => {
  const match = challenge(waves.challenges, "match-speed");
  const visible = challenge(waves.challenges, "find-visible");

  it("match-speed needs the rope's crests within 2% of 2 m/s", () => {
    expect(match.isComplete({ mode: "rope", ropeSpeed: 2, lightWavelength: 1 })).toBe(true);
    expect(match.isComplete({ mode: "rope", ropeSpeed: 2.1, lightWavelength: 1 })).toBe(false);
    expect(match.isComplete({ mode: "light", ropeSpeed: 2, lightWavelength: 1 })).toBe(false);
  });

  it("find-visible needs light mode and 380–750 nanometers", () => {
    expect(visible.isComplete({ mode: "light", ropeSpeed: 0, lightWavelength: 550e-9 })).toBe(true);
    expect(visible.isComplete({ mode: "light", ropeSpeed: 0, lightWavelength: 1e-6 })).toBe(false);
    expect(visible.isComplete({ mode: "rope", ropeSpeed: 0, lightWavelength: 550e-9 })).toBe(false);
  });

  it("visible light is reachable on the 0.02-decade wavelength slider", () => {
    const reachable = Array.from({ length: 751 }, (_, i) => -12 + i * 0.02).some((log) =>
      visible.isComplete({ mode: "light", ropeSpeed: 0, lightWavelength: 10 ** log }),
    );
    expect(reachable).toBe(true);
  });
});

describe("maxwell content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["maxwell", "waves"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(maxwell.deepDive).toMatch(/^# Light Is a Ripple in the Field/);
    expect(waves.deepDive).toMatch(/^# Frequency, Wavelength, and Speed/);
  });
});
