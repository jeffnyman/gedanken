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

describe("plotView regions", () => {
  it("stacks graphs in separate bands", () => {
    const upper = plotView({ width: 600, height: 600 }, { min: 0, max: 1 }, { min: 0, max: 1 }, { top: 0, height: 300 });
    const lower = plotView({ width: 600, height: 600 }, { min: 0, max: 1 }, { min: 0, max: 1 }, { top: 300, height: 300 });
    expect(upper.top + upper.height).toBeLessThanOrEqual(300);
    expect(lower.top).toBeGreaterThanOrEqual(300);
  });
});
