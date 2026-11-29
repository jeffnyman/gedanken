import { describe, expect, it } from "vitest";
import {
  DURATION,
  MAX_SLICES,
  MIN_SLICES,
  TERMINAL_SPEED,
  clampSlices,
  curves,
  relativeShortfall,
  riemannSnapshot,
  sliceTotal,
  slicesFor,
} from "../riemann";

describe("slicesFor", () => {
  it("covers the whole time span without gaps", () => {
    const slices = slicesFor(curves["free-fall"], 7);
    expect(slices).toHaveLength(7);
    expect(slices[0]!.start).toBe(0);
    const last = slices.at(-1)!;
    expect(last.start + last.width).toBeCloseTo(DURATION, 12);
  });

  it("uses the speed at the start of each slice", () => {
    const slices = slicesFor(curves["free-fall"], 3);
    expect(slices.map((s) => s.height)).toEqual([0, 9.8, 19.6]);
  });

  it("gives zero with a single slice that starts at rest", () => {
    expect(sliceTotal(slicesFor(curves["free-fall"], 1))).toBe(0);
  });
});

describe("clampSlices", () => {
  it.each([
    [0, MIN_SLICES],
    [-3, MIN_SLICES],
    [Number.NaN, MIN_SLICES],
    [12.6, 13],
    [1e6, MAX_SLICES],
    [Number.POSITIVE_INFINITY, MAX_SLICES],
  ])("clamps %s to %s", (input, expected) => expect(clampSlices(input)).toBe(expected));
});

describe("slice totals", () => {
  it.each(["free-fall", "air"] as const)("approach the exact distance from below for %s", (id) => {
    let previous = Number.POSITIVE_INFINITY;
    for (const n of [1, 5, 20, 80, MAX_SLICES]) {
      const shortfall = relativeShortfall(riemannSnapshot(id, n));
      expect(shortfall).toBeGreaterThanOrEqual(0);
      expect(shortfall).toBeLessThan(previous);
      previous = shortfall;
    }
  });

  it("matches the free-fall shortfall formula: exactly 1/n", () => {
    for (const n of [1, 10, 100]) expect(relativeShortfall(riemannSnapshot("free-fall", n))).toBeCloseTo(1 / n, 12);
  });

  it("has an exact air-resistance distance below free fall and above terminal-speed-from-start bounds", () => {
    const air = curves.air.exactDistance;
    expect(air).toBeLessThan(curves["free-fall"].exactDistance);
    expect(air).toBeLessThan(TERMINAL_SPEED * DURATION);
    expect(air).toBeGreaterThan(0);
  });

  it("agrees with a very fine numerical sum", () => {
    const n = 200_000;
    const h = DURATION / n;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += curves.air.speed((i + 0.5) * h) * h;
    expect(sum).toBeCloseTo(curves.air.exactDistance, 6);
  });
});
