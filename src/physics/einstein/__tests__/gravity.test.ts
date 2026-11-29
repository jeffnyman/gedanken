import { describe, expect, it } from "vitest";
import {
  BODY_RADIUS,
  MIN_RADIUS,
  deflection,
  mercuryPrecessionArcsecPerCentury,
  orbitStart,
  precessionPerOrbit,
  stepOrbit,
  sunDeflectionArcsec,
  traceRay,
  wellDepth,
  type OrbitState,
} from "../gravity";

describe("light bending", () => {
  it("Einstein's bend is twice Newton's", () => {
    for (const b of [5, 20, 100]) expect(deflection(b, "einstein")).toBeCloseTo(2 * deflection(b, "newton"), 12);
  });

  it("is smaller farther from the mass", () => {
    expect(deflection(10, "einstein")).toBeGreaterThan(deflection(20, "einstein"));
  });

  it("guards against passing inside the photon sphere", () => {
    expect(deflection(0, "einstein")).toBe(2 / MIN_RADIUS);
    expect(Number.isFinite(deflection(Number.NaN, "newton"))).toBe(true);
  });

  it("the traced ray matches the first-order formula far from the mass", () => {
    const traced = traceRay(200, "einstein", 6000, 0.5).bend!;
    expect(traced / deflection(200, "einstein")).toBeCloseTo(1, 1);
  });

  it("bends a little more than the first-order formula close in, and the gap shrinks with distance", () => {
    const ratio = (b: number) => traceRay(b, "einstein", 6000, 0.5).bend! / deflection(b, "einstein");
    expect(ratio(30)).toBeGreaterThan(ratio(200));
    expect(ratio(200)).toBeGreaterThan(1);
  });

  it("a ray aimed at the body is absorbed", () => {
    expect(traceRay(1, "einstein", 100).bend).toBeUndefined();
  });

  it("gives the 1919 eclipse numbers for the Sun", () => {
    expect(sunDeflectionArcsec("einstein")).toBeCloseTo(1.75, 2);
    expect(sunDeflectionArcsec("newton")).toBeCloseTo(0.875, 2);
  });
});

describe("Flamm's surface", () => {
  it("is deepest at the body and flat at the edge", () => {
    expect(wellDepth(40, 40)).toBe(0);
    expect(wellDepth(BODY_RADIUS, 40)).toBeLessThan(wellDepth(10, 40));
  });

  it("steepens toward the mass", () => {
    const slope = (r: number) => wellDepth(r + 0.01, 40) - wellDepth(r, 40);
    expect(slope(4)).toBeGreaterThan(slope(30));
  });

  it("clamps and never returns NaN", () => {
    expect(wellDepth(0, 40)).toBe(wellDepth(BODY_RADIUS, 40));
    expect(Number.isFinite(wellDepth(Number.NaN, 40))).toBe(true);
  });
});

/** Angle of the closest approach after running a few orbits. */
function perihelionShift(a: number, e: number, einstein: boolean, orbits: number): number {
  let state: OrbitState = orbitStart(a, e);
  const dt = 0.02 * Math.sqrt(a);
  let previousR = Math.hypot(state.position.x, state.position.y);
  let falling = true;
  const perihelia: number[] = [];
  for (let i = 0; i < 5e6 && perihelia.length < orbits; i++) {
    state = stepOrbit(state, dt, einstein);
    const r = Math.hypot(state.position.x, state.position.y);
    if (falling && r > previousR) {
      perihelia.push(Math.atan2(state.position.y, state.position.x));
      falling = false;
    } else if (!falling && r < previousR) {
      falling = true;
    }
    previousR = r;
  }
  const first = perihelia[0]!;
  const last = perihelia[perihelia.length - 1]!;
  let shift = last - first;
  while (shift > Math.PI) shift -= 2 * Math.PI;
  while (shift < -Math.PI) shift += 2 * Math.PI;
  return Math.abs(shift) / (perihelia.length - 1);
}

describe("perihelion precession", () => {
  it("does not happen under Newton's law alone", () => {
    expect(perihelionShift(40, 0.5, false, 3)).toBeLessThan(0.002);
  });

  it("matches Einstein's first-order formula for a wide orbit", () => {
    const measured = perihelionShift(200, 0.5, true, 3);
    expect(measured / precessionPerOrbit(200, 0.5)).toBeCloseTo(1, 1);
  });

  it("exceeds the first-order formula for tight orbits, by less the wider the orbit", () => {
    const ratio = (a: number) => perihelionShift(a, 0.5, true, 3) / precessionPerOrbit(a, 0.5);
    expect(ratio(60)).toBeGreaterThan(ratio(200));
    expect(ratio(200)).toBeGreaterThan(1);
  });

  it("gives Mercury's 43 arcseconds per century", () => {
    expect(mercuryPrecessionArcsecPerCentury()).toBeCloseTo(43, 0);
  });
});
