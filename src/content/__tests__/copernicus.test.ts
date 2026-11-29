import { describe, expect, it } from "vitest";
import { content } from "..";
import {
  INNER_PLANETS,
  angleAtGreatestElongation,
  elongationSnapshot,
} from "../../math-forge/circle-geometry/elongation";
import { circleGeometry, copernicus } from "../copernicus";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("copernicus challenges", () => {
  const catchRetrograde = challenge(copernicus.challenges, "catch-retrograde");
  const earthView = challenge(copernicus.challenges, "earth-view");

  it("catch-retrograde needs the sky paused during retrograde motion", () => {
    expect(catchRetrograde.isComplete({ paused: true, retrograde: true, view: "sun" })).toBe(true);
    expect(catchRetrograde.isComplete({ paused: false, retrograde: true, view: "sun" })).toBe(false);
    expect(catchRetrograde.isComplete({ paused: true, retrograde: false, view: "sun" })).toBe(false);
  });

  it("earth-view completes in the Earth-centered view", () => {
    expect(earthView.isComplete({ paused: false, retrograde: false, view: "earth" })).toBe(true);
    expect(earthView.isComplete({ paused: false, retrograde: false, view: "sun" })).toBe(false);
  });
});

describe("circle-geometry challenge", () => {
  const greatest = challenge(circleGeometry.challenges, "greatest-elongation");
  const venusPeak = angleAtGreatestElongation(INNER_PLANETS.venus.radius);

  it("completes within half a degree of Venus's greatest elongation", () => {
    expect(greatest.isComplete(elongationSnapshot("venus", venusPeak))).toBe(true);
    expect(greatest.isComplete(elongationSnapshot("venus", venusPeak + 5))).toBe(true);
    expect(greatest.isComplete(elongationSnapshot("venus", venusPeak + 20))).toBe(false);
    expect(greatest.isComplete(elongationSnapshot("venus", 0))).toBe(false);
  });

  it("is reachable on the whole-degree slider", () => {
    expect(greatest.isComplete(elongationSnapshot("venus", Math.round(venusPeak)))).toBe(true);
  });

  it("needs Venus, not Mercury", () => {
    const mercuryPeak = angleAtGreatestElongation(INNER_PLANETS.mercury.radius);
    expect(greatest.isComplete(elongationSnapshot("mercury", mercuryPeak))).toBe(false);
  });
});

describe("copernicus content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["copernicus", "circle-geometry"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(copernicus.deepDive).toMatch(/^# Moving the Center of the Universe/);
    expect(circleGeometry.deepDive).toMatch(/^# Measuring the Planets with Angles/);
  });
});
