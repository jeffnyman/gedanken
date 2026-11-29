import { describe, expect, it } from "vitest";
import { content } from "..";
import { lightClockSnapshot, MAX_SPEED } from "../../physics/einstein/light-clock";
import { triangleSnapshot } from "../../math-forge/lorentz-geometry/triangle";
import { einsteinSpecialRelativity, lorentzGeometry } from "../einstein/special-relativity";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("einstein-special-relativity challenges", () => {
  const halfRate = challenge(einsteinSpecialRelativity.challenges, "half-rate");
  const nearLight = challenge(einsteinSpecialRelativity.challenges, "near-light");

  it("half-rate completes within 2% of a 2x slower clock", () => {
    expect(halfRate.isComplete(lightClockSnapshot(Math.sqrt(3) / 2))).toBe(true);
    expect(halfRate.isComplete(lightClockSnapshot(0.865))).toBe(true);
    expect(halfRate.isComplete(lightClockSnapshot(0.87))).toBe(true);
    expect(halfRate.isComplete(lightClockSnapshot(0.85))).toBe(false);
    expect(halfRate.isComplete(lightClockSnapshot(0.9))).toBe(false);
    expect(halfRate.isComplete(lightClockSnapshot(0))).toBe(false);
  });

  it("near-light is reachable at the speed clamp and not below 99%", () => {
    expect(nearLight.isComplete(lightClockSnapshot(MAX_SPEED))).toBe(true);
    expect(nearLight.isComplete(lightClockSnapshot(1))).toBe(true);
    expect(nearLight.isComplete(lightClockSnapshot(0.99))).toBe(false);
  });
});

describe("lorentz-geometry challenge", () => {
  const doubleStretch = challenge(lorentzGeometry.challenges, "double-stretch");

  it("completes when the long side is twice the height", () => {
    expect(doubleStretch.isComplete(triangleSnapshot(Math.sqrt(3) / 2))).toBe(true);
    expect(doubleStretch.isComplete(triangleSnapshot(0.8))).toBe(false);
    expect(doubleStretch.isComplete(triangleSnapshot(0.95))).toBe(false);
  });
});

describe("einstein-special-relativity content", () => {
  it("passes complete-status validation once marked complete", () => {
    const graph = {
      modules: content.modules.map((m) => (m.id === "einstein-special-relativity" ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (f.id === "lorentz-geometry" ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(einsteinSpecialRelativity.deepDive).toMatch(/^# The Speed That Wouldn't Add Up/);
    expect(lorentzGeometry.deepDive).toMatch(/^# Inventing the Lorentz Factor/);
  });

  it("cites a source for every myth-vs-record entry", () => {
    for (const entry of einsteinSpecialRelativity.mythVsRecord ?? []) {
      expect(entry.sources.length).toBeGreaterThan(0);
    }
  });
});
