import { describe, expect, it } from "vitest";
import {
  CONE_HALF_ANGLE,
  MAX_TILT,
  clampTilt,
  conicKind,
  conicPoints,
  eccentricityForTilt,
  parabolaTilt,
  windowArc,
} from "../conics";

describe("eccentricityForTilt", () => {
  it("is a circle with a flat cut and a parabola when parallel to the side", () => {
    expect(eccentricityForTilt(0)).toBe(0);
    expect(eccentricityForTilt(parabolaTilt())).toBeCloseTo(1, 12);
    expect(parabolaTilt()).toBe(90 - CONE_HALF_ANGLE);
  });

  it("grows with tilt", () => {
    let previous = -1;
    for (let tilt = 0; tilt <= MAX_TILT; tilt += 1) {
      const e = eccentricityForTilt(tilt);
      expect(e).toBeGreaterThan(previous);
      previous = e;
    }
  });

  it("clamps tilt", () => {
    expect(clampTilt(-10)).toBe(0);
    expect(clampTilt(Number.NaN)).toBe(0);
    expect(clampTilt(200)).toBe(MAX_TILT);
  });
});

describe("conicKind", () => {
  it.each([
    [0, "circle"],
    [0.3, "ellipse"],
    [1, "parabola"],
    [1.4, "hyperbola"],
  ] as const)("e = %s is a %s", (e, kind) => expect(conicKind(e)).toBe(kind));
});

describe("conicPoints", () => {
  it("keeps a focus at the origin: r = p / (1 + e cos θ)", () => {
    for (const p of conicPoints(0.5, 1, 100, 36)) {
      const r = Math.hypot(p.x, p.y);
      const cos = p.x / r;
      expect(r * (1 + 0.5 * cos)).toBeCloseTo(1, 9);
    }
  });

  it("closes for ellipses and stays bounded for open curves", () => {
    expect(conicPoints(0.5).length).toBe(721);
    for (const p of conicPoints(1.3, 1, 6)) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(6);
    for (const p of conicPoints(1, 1, 6)) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
  });
});

describe("windowArc", () => {
  it("covers the most ground near perihelion and the least near aphelion", () => {
    const near = windowArc(0.5, -0.05, 0.1);
    const far = windowArc(0.5, 0.45, 0.1);
    expect(near).toBeGreaterThan(2 * far);
  });

  it("is the same everywhere on a circle", () => {
    expect(windowArc(0, 0, 0.1)).toBeCloseTo(windowArc(0, 0.4, 0.1), 6);
  });
});
