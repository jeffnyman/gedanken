import { describe, expect, it } from "vitest";
import {
  EARTH_RADIUS,
  ESCAPE_RADIUS,
  MAX_LAUNCH_SPEED,
  MAX_SUBSTEP,
  MOUNTAIN_HEIGHT,
  advanceShot,
  cannonballSnapshot,
  circularSpeed,
  clampLaunchSpeed,
  eccentricity,
  escapeSpeed,
  fire,
  gravity,
  launchState,
  moonTestRatio,
  orbitalPeriod,
  predictOutcome,
  specificEnergy,
  type Shot,
} from "../cannonball";

const launchRadius = EARTH_RADIUS + MOUNTAIN_HEIGHT;
const radius = (shot: Shot) => Math.hypot(shot.body.position.x, shot.body.position.y);

describe("gravity", () => {
  it("points toward Earth's center with inverse-square strength", () => {
    const a = gravity({ x: 0, y: 2 });
    expect(a.x).toBeCloseTo(0, 12);
    expect(a.y).toBeCloseTo(-0.25, 12);
  });

  it("stays finite at the center", () => {
    const a = gravity({ x: 0, y: 0 });
    expect(Number.isFinite(a.x) && Number.isFinite(a.y)).toBe(true);
  });
});

describe("clampLaunchSpeed", () => {
  it.each([
    [-1, 0],
    [Number.NaN, 0],
    [0.5, 0.5],
    [99, MAX_LAUNCH_SPEED],
  ])("clamps %s to %s", (input, expected) => expect(clampLaunchSpeed(input)).toBe(expected));
});

describe("predictOutcome", () => {
  it("drops straight down at zero speed, like an apple", () => {
    expect(predictOutcome(0)).toBe("lands");
  });

  it("orbits at circular speed and escapes at escape speed", () => {
    expect(predictOutcome(circularSpeed(launchRadius))).toBe("orbits");
    expect(predictOutcome(escapeSpeed(launchRadius) + 1e-9)).toBe("escapes");
    expect(predictOutcome(escapeSpeed(launchRadius) - 1e-3)).toBe("orbits");
  });

  it("has a single landing/orbit threshold between 0 and circular speed", () => {
    let previous = predictOutcome(0);
    let changes = 0;
    for (let v = 0; v <= circularSpeed(launchRadius); v += 0.001) {
      const outcome = predictOutcome(v);
      if (outcome !== previous) changes++;
      previous = outcome;
    }
    expect(changes).toBe(1);
  });
});

describe("eccentricity", () => {
  it("is zero for a circular orbit and grows away from it", () => {
    const vc = circularSpeed(launchRadius);
    expect(eccentricity(launchState(vc))).toBeCloseTo(0, 12);
    expect(eccentricity(launchState(vc * 1.1))).toBeGreaterThan(0.1);
    expect(eccentricity(launchState(vc * 0.9))).toBeGreaterThan(0.1);
  });

  it("is at least 1 for an escaping shot", () => {
    expect(eccentricity(launchState(escapeSpeed(launchRadius)))).toBeCloseTo(1, 9);
  });
});

describe("advanceShot", () => {
  it("lands a slow shot on the surface", () => {
    let shot = fire(0.3);
    for (let i = 0; i < 2000 && shot.status === "flying"; i++) shot = advanceShot(shot, 0.01);
    expect(shot.status).toBe("landed");
    expect(radius(shot)).toBeCloseTo(EARTH_RADIUS, 9);
  });

  it("keeps a circular orbit at constant height for a full period", () => {
    const vc = circularSpeed(launchRadius);
    const period = orbitalPeriod(launchState(vc));
    let shot = fire(vc);
    for (let t = 0; t < period; t += 0.05) {
      shot = advanceShot(shot, 0.05);
      expect(Math.abs(radius(shot) - launchRadius)).toBeLessThan(1e-5);
    }
  });

  it("returns to the mountain after one period (Kepler's third law)", () => {
    const v = circularSpeed(launchRadius) * 1.08;
    const period = orbitalPeriod(launchState(v));
    const shot = advanceShot(fire(v), period);
    expect(shot.body.position.x).toBeCloseTo(0, 4);
    expect(shot.body.position.y).toBeCloseTo(launchRadius, 4);
  });

  it("conserves energy along an elliptical orbit", () => {
    const v = circularSpeed(launchRadius) * 1.15;
    const start = specificEnergy(launchState(v));
    let shot = fire(v);
    for (let i = 0; i < 500; i++) shot = advanceShot(shot, 0.05);
    expect(Math.abs(specificEnergy(shot.body) - start) / Math.abs(start)).toBeLessThan(1e-6);
  });

  it("is frame-rate independent", () => {
    const v = 1.05;
    let fine = fire(v);
    for (let i = 0; i < 300; i++) fine = advanceShot(fine, 1 / 60);
    let coarse = fire(v);
    for (let i = 0; i < 100; i++) coarse = advanceShot(coarse, 1 / 20);
    expect(fine.body.position.x).toBeCloseTo(coarse.body.position.x, 4);
    expect(fine.body.position.y).toBeCloseTo(coarse.body.position.y, 4);
  });

  it("stops once the ball leaves the scene", () => {
    let shot = fire(MAX_LAUNCH_SPEED);
    for (let i = 0; i < 5000 && shot.status === "flying"; i++) shot = advanceShot(shot, 0.05);
    expect(shot.status).toBe("escaped");
    expect(radius(shot)).toBeGreaterThanOrEqual(ESCAPE_RADIUS);
  });

  it("ignores invalid steps and finished shots", () => {
    const shot = fire(0.8);
    for (const dt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(advanceShot(shot, dt)).toBe(shot);
    const landed: Shot = { ...shot, status: "landed" };
    expect(advanceShot(landed, 1)).toBe(landed);
  });

  it("subdivides large steps", () => {
    const big = advanceShot(fire(1), 0.1);
    let small = fire(1);
    for (let i = 0; i < 0.1 / MAX_SUBSTEP; i++) small = advanceShot(small, MAX_SUBSTEP);
    expect(big.body.position.x).toBeCloseTo(small.body.position.x, 9);
  });
});

describe("Newton's Moon test", () => {
  it("gravity at the Moon is 1/3600 of gravity at the surface", () => {
    expect(moonTestRatio()).toBeCloseTo(1 / 3600, 12);
  });
});

describe("cannonballSnapshot", () => {
  it("reports outcome and shape for the shot", () => {
    const vc = circularSpeed(launchRadius);
    expect(cannonballSnapshot(vc)).toEqual({ launchSpeed: vc, outcome: "orbits", eccentricity: expect.closeTo(0, 9) });
    expect(cannonballSnapshot(0).outcome).toBe("lands");
  });
});
