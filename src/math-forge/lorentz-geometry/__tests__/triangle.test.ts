import { describe, expect, it } from "vitest";
import { lorentzFactor } from "../../../physics/einstein/light-clock";
import { MAX_SPEED, solveTriangle, speedForBase, triangleSnapshot } from "../triangle";

describe("solveTriangle", () => {
  it("collapses to a vertical line at rest", () => {
    expect(solveTriangle(0)).toEqual({ tall: 1, base: 0, long: 1, stretch: 1 });
  });

  it("obeys Pythagoras at every speed", () => {
    for (const v of [0.1, 0.5, 0.866, 0.99, MAX_SPEED]) {
      const { tall, base, long } = solveTriangle(v);
      expect(long * long).toBeCloseTo(tall * tall + base * base, 9);
    }
  });

  it("keeps light at c: long side and base are covered in the same time", () => {
    for (const v of [0.2, 0.6, 0.95]) {
      const { base, long } = solveTriangle(v);
      expect(base / long).toBeCloseTo(v, 12);
    }
  });

  it("its stretch is the Lorentz factor", () => {
    for (const v of [0, 0.3, 0.6, 0.8, MAX_SPEED]) {
      expect(solveTriangle(v).stretch).toBeCloseTo(lorentzFactor(v), 12);
    }
  });

  it("stretch is independent of clock height", () => {
    expect(solveTriangle(0.6, 7).stretch).toBeCloseTo(solveTriangle(0.6, 1).stretch, 12);
  });

  it("stays finite at and beyond light speed and with bad heights", () => {
    for (const v of [1, 10, Number.POSITIVE_INFINITY, Number.NaN]) {
      const t = solveTriangle(v);
      expect(Object.values(t).every(Number.isFinite)).toBe(true);
    }
    expect(solveTriangle(0.5, -2).tall).toBe(1);
    expect(solveTriangle(0.5, Number.NaN).tall).toBe(1);
  });
});

describe("speedForBase", () => {
  it("inverts the base length", () => {
    for (const v of [0, 0.25, 0.6, 0.9]) {
      expect(speedForBase(solveTriangle(v).base)).toBeCloseTo(v, 10);
    }
  });

  it("clamps out-of-range drags", () => {
    expect(speedForBase(-3)).toBe(0);
    expect(speedForBase(Number.NaN)).toBe(0);
    expect(speedForBase(1e6)).toBe(MAX_SPEED);
    expect(speedForBase(Number.POSITIVE_INFINITY)).toBe(MAX_SPEED);
  });
});

describe("triangleSnapshot", () => {
  it("reports a stretch of 2 at about 87% of light speed", () => {
    expect(triangleSnapshot(Math.sqrt(3) / 2).stretch).toBeCloseTo(2, 12);
  });
});
