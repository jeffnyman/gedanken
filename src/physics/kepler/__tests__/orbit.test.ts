import { describe, expect, it } from "vitest";
import {
  MARS,
  TYCHO_ACCURACY_ARCMIN,
  clampEccentricity,
  largestMissArcmin,
  orbitPosition,
  solveKepler,
  sweptArea,
  tychoPositions,
} from "../orbit";

describe("solveKepler", () => {
  it("satisfies Kepler's equation", () => {
    for (const e of [0, 0.0934, 0.5, 0.9]) {
      for (const M of [0, 0.3, 2, 3.14, 5.9]) {
        const E = solveKepler(M, e);
        const residual = E - e * Math.sin(E) - (((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
        expect(Math.abs(residual)).toBeLessThan(1e-12);
      }
    }
  });

  it("is the identity for a circle and finite for bad input", () => {
    expect(solveKepler(1.2, 0)).toBeCloseTo(1.2, 12);
    expect(Number.isFinite(solveKepler(Number.NaN, 0.5))).toBe(true);
    expect(Number.isFinite(solveKepler(1, 5))).toBe(true);
  });

  it("clamps eccentricity", () => {
    expect(clampEccentricity(-1)).toBe(0);
    expect(clampEccentricity(Number.NaN)).toBe(0);
    expect(clampEccentricity(2)).toBeLessThan(1);
  });
});

describe("orbitPosition", () => {
  const { a, e, period } = MARS;
  const distance = (t: number) => {
    const p = orbitPosition(a, e, period, t);
    return Math.hypot(p.x, p.y);
  };

  it("is closest at perihelion and farthest at aphelion", () => {
    expect(distance(0)).toBeCloseTo(a * (1 - e), 12);
    expect(distance(period / 2)).toBeCloseTo(a * (1 + e), 12);
  });

  it("keeps the Sun at a focus: distances to both foci add up to the long axis", () => {
    for (const t of [0.1, 0.5, 1.3]) {
      const p = orbitPosition(a, e, period, t);
      const otherFocus = { x: -2 * a * e, y: 0 };
      expect(Math.hypot(p.x, p.y) + Math.hypot(p.x - otherFocus.x, p.y - otherFocus.y)).toBeCloseTo(2 * a, 12);
    }
  });

  it("returns after one period", () => {
    const p = orbitPosition(a, e, period, 0.37);
    const q = orbitPosition(a, e, period, 0.37 + period);
    expect(q.x).toBeCloseTo(p.x, 9);
    expect(q.y).toBeCloseTo(p.y, 9);
  });

  it("moves faster near the Sun", () => {
    const step = 0.01;
    const arc = (t: number) => {
      const p = orbitPosition(a, e, period, t);
      const q = orbitPosition(a, e, period, t + step);
      return Math.hypot(q.x - p.x, q.y - p.y);
    };
    expect(arc(0)).toBeGreaterThan(arc(period / 2));
  });
});

describe("equal areas in equal times", () => {
  /** Area of the fan from the Sun, by summing thin triangles. */
  const fanArea = (e: number, t1: number, t2: number) => {
    const n = 20000;
    let area = 0;
    for (let i = 0; i < n; i++) {
      const p = orbitPosition(1, e, 1, t1 + ((t2 - t1) * i) / n);
      const q = orbitPosition(1, e, 1, t1 + ((t2 - t1) * (i + 1)) / n);
      area += (p.x * q.y - p.y * q.x) / 2;
    }
    return area;
  };

  it("holds near the Sun and far from it", () => {
    for (const e of [0.0934, 0.6]) {
      const near = fanArea(e, -0.05, 0.05);
      const far = fanArea(e, 0.45, 0.55);
      expect(near).toBeCloseTo(far, 6);
      expect(near).toBeCloseTo(sweptArea(1, e, 1, 0, 0.1), 6);
    }
  });
});

describe("fitting Tycho's Mars", () => {
  const points = tychoPositions();

  it("a circle around the Sun misses by degrees", () => {
    const miss = largestMissArcmin(points, { kind: "circle", a: MARS.a, offset: 0 });
    expect(miss).toBeGreaterThan(5 * 60);
  });

  it("no off-center circle gets within Tycho's accuracy", () => {
    let best = Number.POSITIVE_INFINITY;
    for (let offset = 0.12; offset <= 0.17; offset += 0.0005) {
      best = Math.min(best, largestMissArcmin(points, { kind: "circle", a: MARS.a, offset }));
    }
    expect(best).toBeGreaterThan(3 * TYCHO_ACCURACY_ARCMIN);
  });

  it("an ellipse with the Sun at a focus fits", () => {
    const miss = largestMissArcmin(points, { kind: "ellipse", a: MARS.a, offset: MARS.a * MARS.e });
    expect(miss).toBeLessThan(0.1);
  });

  it("is reachable on a 0.0005 AU offset grid", () => {
    const offset = Math.round((MARS.a * MARS.e) / 0.0005) * 0.0005;
    expect(largestMissArcmin(points, { kind: "ellipse", a: MARS.a, offset })).toBeLessThan(TYCHO_ACCURACY_ARCMIN);
  });
});
