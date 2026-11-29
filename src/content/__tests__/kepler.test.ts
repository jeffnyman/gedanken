import { describe, expect, it } from "vitest";
import { content } from "..";
import { eccentricityForTilt, parabolaTilt } from "../../math-forge/conics/conics";
import { conics, kepler } from "../kepler";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("kepler challenges", () => {
  const fit = challenge(kepler.challenges, "fit-tycho");
  const areas = challenge(kepler.challenges, "equal-areas");

  it("fit-tycho needs every position within 2 arcminutes", () => {
    expect(fit.isComplete({ shape: "ellipse", largestMissArcmin: 1.2, showWedges: false })).toBe(true);
    expect(fit.isComplete({ shape: "circle", largestMissArcmin: 13.9, showWedges: false })).toBe(false);
  });

  it("equal-areas completes when the wedges are shown", () => {
    expect(areas.isComplete({ shape: "ellipse", largestMissArcmin: 0, showWedges: true })).toBe(true);
    expect(areas.isComplete({ shape: "ellipse", largestMissArcmin: 0, showWedges: false })).toBe(false);
  });
});

describe("conics challenges", () => {
  const parabola = challenge(conics.challenges, "parabola");
  const fastest = challenge(conics.challenges, "fastest-stretch");

  it("parabola completes near e = 1 and is reachable on the half-degree slider", () => {
    expect(parabola.isComplete({ eccentricity: eccentricityForTilt(parabolaTilt()), windowCenter: 0.5 })).toBe(true);
    expect(parabola.isComplete({ eccentricity: eccentricityForTilt(parabolaTilt() - 0.5), windowCenter: 0.5 })).toBe(true);
    expect(parabola.isComplete({ eccentricity: eccentricityForTilt(parabolaTilt() - 3), windowCenter: 0.5 })).toBe(false);
  });

  it("fastest-stretch completes with the window centered on perihelion, from either side", () => {
    expect(fastest.isComplete({ eccentricity: 0.5, windowCenter: 0 })).toBe(true);
    expect(fastest.isComplete({ eccentricity: 0.5, windowCenter: 0.98 })).toBe(true);
    expect(fastest.isComplete({ eccentricity: 0.5, windowCenter: 0.5 })).toBe(false);
  });
});

describe("kepler content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["kepler", "conics"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(kepler.deepDive).toMatch(/^# The War on Mars/);
    expect(conics.deepDive).toMatch(/^# Slicing the Cone/);
  });
});
