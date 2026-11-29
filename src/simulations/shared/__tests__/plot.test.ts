import { describe, expect, it } from "vitest";
import { niceStep, plotView } from "../plot";

describe("niceStep", () => {
  it.each([
    [3, 0.5],
    [44, 10],
    [0.01, 0.002],
    [1, 0.2],
  ])("picks a round step for span %s", (span, step) => {
    expect(niceStep(span)).toBeCloseTo(step, 12);
  });

  it("handles degenerate spans", () => {
    expect(niceStep(0)).toBe(1);
    expect(niceStep(Number.NaN)).toBe(1);
  });
});

describe("plotView", () => {
  it("maps data corners to the plot area and back", () => {
    const view = plotView({ width: 600, height: 400 }, { min: 0, max: 3 }, { min: 0, max: 40 });
    expect(view.toPx(0, 0)).toEqual({ px: view.left, py: view.top + view.height });
    expect(view.toPx(3, 40)).toEqual({ px: view.left + view.width, py: view.top });
    expect(view.fromPx(view.toPx(1.25, 0).px)).toBeCloseTo(1.25, 12);
  });
});
