import { describe, expect, it } from "vitest";
import { content } from "..";
import { poleTriangle, angleSum } from "../../math-forge/curvature/sphere";
import { curvature, einsteinGeneralRelativity } from "../einstein/general-relativity";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};
const sumOf = (lat: number, spread: number) => {
  const t = poleTriangle(lat, spread);
  return { angleSum: angleSum(t.a, t.b, t.c) };
};

describe("general relativity challenges", () => {
  const bend = challenge(einsteinGeneralRelativity.challenges, "bend-light");
  const precession = challenge(einsteinGeneralRelativity.challenges, "precession");

  it("bend-light needs a ray within 8 star-widths (24 r_s)", () => {
    expect(bend.isComplete({ closestRay: undefined, einsteinOrbits: 0 })).toBe(false);
    expect(bend.isComplete({ closestRay: 24, einsteinOrbits: 0 })).toBe(true);
    expect(bend.isComplete({ closestRay: 30, einsteinOrbits: 0 })).toBe(false);
  });

  it("precession needs two orbits with Einstein's correction", () => {
    expect(precession.isComplete({ closestRay: undefined, einsteinOrbits: 1 })).toBe(false);
    expect(precession.isComplete({ closestRay: undefined, einsteinOrbits: 2 })).toBe(true);
  });
});

describe("curvature challenges", () => {
  const right = challenge(curvature.challenges, "three-right-angles");
  const flat = challenge(curvature.challenges, "flat-up-close");

  it("three-right-angles completes for the octant", () => {
    expect(right.isComplete(sumOf(0, 90))).toBe(true);
    expect(right.isComplete(sumOf(0, 60))).toBe(false);
  });

  it("flat-up-close completes for a small triangle near the pole", () => {
    expect(flat.isComplete(sumOf(85, 10))).toBe(true);
    expect(flat.isComplete(sumOf(40, 60))).toBe(false);
  });
});

describe("general relativity content", () => {
  it("is the final module: its cliffhanger stays an open question", () => {
    expect(einsteinGeneralRelativity.nextModuleId).toBeNull();
    expect(einsteinGeneralRelativity.cliffhangerResolvedBy).toBeUndefined();
  });

  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["einstein-general-relativity", "curvature"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(einsteinGeneralRelativity.deepDive).toMatch(/^# Gravity Is the Shape of Spacetime/);
    expect(curvature.deepDive).toMatch(/^# What Curved Means from the Inside/);
  });
});
