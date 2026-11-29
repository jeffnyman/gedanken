import { describe, expect, it } from "vitest";
import {
  G,
  MAX_GAP,
  MIN_NONZERO_GAP,
  T_MAX,
  clampMoment,
  fallen,
  gapFromSlider,
  instantSpeed,
  secantSlope,
  secantSnapshot,
  slopeError,
} from "../secant";

describe("secantSlope", () => {
  it("is average speed: distance over time", () => {
    const result = secantSlope(fallen, 1, 1);
    expect(result).toEqual({ ok: true, slope: (fallen(2) - fallen(1)) / 1 });
  });

  it("closes in on the instant speed, with error shrinking in step with the gap", () => {
    const t = 1.5;
    for (const gap of [0.5, 0.1, 0.01, 0.001]) {
      const result = secantSlope(fallen, t, gap);
      if (!result.ok) throw new Error("expected a slope");
      // For distance = ½gt², the average speed over [t, t+gap] is exactly g·t + ½g·gap.
      expect(result.slope - instantSpeed(t)).toBeCloseTo(0.5 * G * gap, 9);
    }
  });

  it("works from either side", () => {
    const result = secantSlope(fallen, 1, -0.001);
    expect(result.ok && result.slope).toBeCloseTo(instantSpeed(1), 2);
  });

  it("reports 0 ÷ 0 instead of returning NaN", () => {
    expect(secantSlope(fallen, 1, 0)).toEqual({ ok: false, reason: "zero-gap" });
    expect(secantSlope(fallen, 1, Number.NaN)).toEqual({ ok: false, reason: "zero-gap" });
    expect(secantSlope(fallen, Number.POSITIVE_INFINITY, 0.1)).toEqual({ ok: false, reason: "zero-gap" });
  });
});

describe("gapFromSlider", () => {
  it("maps the ends of the slider", () => {
    expect(gapFromSlider(0)).toBe(0);
    expect(gapFromSlider(1)).toBeCloseTo(MIN_NONZERO_GAP, 12);
    expect(gapFromSlider(100)).toBeCloseTo(MAX_GAP, 12);
  });

  it("shrinks by the same factor each step", () => {
    const ratio = gapFromSlider(50) / gapFromSlider(49);
    expect(gapFromSlider(80) / gapFromSlider(79)).toBeCloseTo(ratio, 9);
  });

  it("handles bad input", () => {
    expect(gapFromSlider(-5)).toBe(0);
    expect(gapFromSlider(Number.NaN)).toBe(0);
    expect(gapFromSlider(500)).toBeCloseTo(MAX_GAP, 12);
  });
});

describe("clampMoment", () => {
  it("keeps the second point on the graph", () => {
    expect(clampMoment(-1)).toBe(0);
    expect(clampMoment(99)).toBe(T_MAX - MAX_GAP);
    expect(clampMoment(Number.NaN)).toBe(0);
  });
});

describe("slopeError", () => {
  it("is undefined at a zero gap or a zero tangent", () => {
    expect(slopeError(secantSnapshot(1, 0))).toBeUndefined();
    expect(slopeError(secantSnapshot(0, 0.1))).toBeUndefined();
  });

  it("falls below 2% once the gap is small enough", () => {
    expect(slopeError(secantSnapshot(1.5, 0.5))!).toBeGreaterThan(0.02);
    expect(slopeError(secantSnapshot(1.5, 0.05))!).toBeLessThan(0.02);
  });
});
