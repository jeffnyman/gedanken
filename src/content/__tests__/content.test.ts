import { describe, expect, it } from "vitest";
import { content, timeline } from "..";
import { validateContent } from "../validate";

describe("authored content", () => {
  it("passes validateContent()", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("has a stub for every era in chronological chain order", () => {
    expect(timeline.map((m) => m.id)).toEqual([
      "copernicus",
      "galileo",
      "kepler",
      "newton",
      "maxwell",
      "planck",
      "einstein-special-relativity",
      "einstein-general-relativity",
    ]);
  });

  it("assigns each Math Forge to the module that motivates it", () => {
    const byModule = Object.fromEntries(
      timeline.map((m) => [m.id, content.mathForges.filter((f) => f.moduleId === m.id).map((f) => f.id)]),
    );
    expect(byModule).toEqual({
      copernicus: ["circle-geometry"],
      galileo: ["vectors"],
      kepler: ["conics"],
      newton: ["derivatives", "integrals"],
      maxwell: ["waves"],
      planck: ["discrete-sums"],
      "einstein-special-relativity": ["lorentz-geometry"],
      "einstein-general-relativity": ["curvature"],
    });
  });

  it("has every module and Math Forge marked complete", () => {
    const drafts = [...content.modules, ...content.mathForges].filter((item) => item.status !== "complete").map((item) => item.id);
    expect(drafts).toEqual([]);
  });
});
