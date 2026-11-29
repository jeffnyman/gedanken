import { describe, expect, it } from "vitest";
import {
  LAUNCH_HEIGHT,
  MAX_SIDEWAYS_SPEED,
  TARGET_DISTANCE,
  TICK,
  clampSidewaysSpeed,
  fallRatios,
  flightTime,
  landingDistance,
  positionAt,
  projectileSnapshot,
  tickPositions,
  velocityAt,
} from "../projectile";

describe("positionAt", () => {
  it("starts at the launch point and ends on the ground", () => {
    expect(positionAt(8, 0)).toEqual({ x: 0, y: LAUNCH_HEIGHT });
    expect(positionAt(8, flightTime()).y).toBeCloseTo(0, 9);
    expect(positionAt(8, 999).y).toBeCloseTo(0, 9);
  });

  it("is a parabola: height depends on the square of sideways distance", () => {
    const v = 6;
    for (const t of [0.3, 0.9, 1.6]) {
      const p = positionAt(v, t);
      const k = (LAUNCH_HEIGHT - p.y) / (p.x * p.x);
      expect(k).toBeCloseTo((LAUNCH_HEIGHT - positionAt(v, 0.5).y) / positionAt(v, 0.5).x ** 2, 9);
    }
  });

  it("falls exactly as fast with or without sideways motion", () => {
    for (const t of [0.2, 1, 1.8]) expect(positionAt(0, t).y).toBeCloseTo(positionAt(MAX_SIDEWAYS_SPEED, t).y, 12);
  });

  it("never returns NaN", () => {
    const p = positionAt(Number.NaN, Number.NaN);
    expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
  });
});

describe("velocityAt", () => {
  it("keeps the sideways part fixed while the downward part grows", () => {
    expect(velocityAt(7, 0)).toEqual({ x: 7, y: -0 });
    expect(velocityAt(7, 1).x).toBe(7);
    expect(velocityAt(7, 1).y).toBeCloseTo(-9.8, 12);
  });
});

describe("ticks", () => {
  it("are evenly spaced sideways", () => {
    const points = tickPositions(8);
    for (let k = 2; k < points.length - 1; k++) {
      expect(points[k]!.x - points[k - 1]!.x).toBeCloseTo(8 * TICK, 9);
    }
  });

  it("fall by the odd numbers 1, 3, 5, 7 (Galileo's rule)", () => {
    const ratios = fallRatios(5);
    [1, 3, 5, 7, 9].forEach((n, i) => expect(ratios[i]).toBeCloseTo(n, 9));
    expect(fallRatios(-2)).toEqual([]);
  });
});

describe("landing", () => {
  it("is sideways speed times flight time", () => {
    expect(landingDistance(5)).toBeCloseTo(5 * flightTime(), 12);
    expect(landingDistance(-4)).toBe(0);
  });

  it("can reach the target within the speed range", () => {
    expect(landingDistance(MAX_SIDEWAYS_SPEED)).toBeGreaterThan(TARGET_DISTANCE);
  });

  it("clamps speed", () => {
    expect(clampSidewaysSpeed(99)).toBe(MAX_SIDEWAYS_SPEED);
    expect(projectileSnapshot(99).sidewaysSpeed).toBe(MAX_SIDEWAYS_SPEED);
  });
});
