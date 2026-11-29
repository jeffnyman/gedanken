import { describe, expect, it } from "vitest";
import {
  PLANETS,
  angleDifference,
  elongation,
  geocentric,
  heliocentric,
  isRetrograde,
  longitudeRate,
  orbitalPeriod,
  skyPosition,
  skyTrail,
  synodicPeriod,
  type Planet,
} from "../sky";

const { earth, mars, jupiter, saturn } = PLANETS;

/** Find the retrograde stretch around opposition (t = 0) by scanning outward. */
function retrogradeSpan(planet: Planet): { start: number; end: number } {
  const step = 1 / 3650;
  let start = 0;
  while (isRetrograde(planet, start - step)) start -= step;
  let end = 0;
  while (isRetrograde(planet, end + step)) end += step;
  return { start, end };
}

describe("orbits", () => {
  it("Earth stays 1 AU from the Sun and returns after one year", () => {
    for (const t of [0, 0.3, 0.77]) {
      const p = heliocentric(earth, t);
      expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(1, 12);
    }
    const a = heliocentric(earth, 0);
    const b = heliocentric(earth, 1);
    expect(b.x).toBeCloseTo(a.x, 9);
    expect(b.y).toBeCloseTo(a.y, 9);
  });

  it("uses Kepler's third law for periods", () => {
    expect(orbitalPeriod(mars)).toBeCloseTo(1.881, 2);
    expect(orbitalPeriod(jupiter)).toBeCloseTo(11.87, 1);
  });

  it("keeps every planet at its orbit radius, including the tilt", () => {
    for (const planet of [mars, jupiter, saturn]) {
      const p = heliocentric(planet, 0.41);
      expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(planet.radius, 12);
    }
  });

  it("an Earth-centered view is just a change of reference point", () => {
    const g = geocentric(mars, 0.5);
    const p = heliocentric(mars, 0.5);
    const e = heliocentric(earth, 0.5);
    expect(g.x).toBeCloseTo(p.x - e.x, 12);
  });
});

describe("retrograde motion", () => {
  it("happens at opposition and not at conjunction", () => {
    for (const planet of [mars, jupiter, saturn]) {
      // Within a few degrees of 180°: the tilted orbits keep planets slightly off the Sun-Earth line.
      expect(elongation(planet, 0)).toBeGreaterThan(175);
      expect(isRetrograde(planet, 0)).toBe(true);
      expect(isRetrograde(planet, synodicPeriod(planet) / 2)).toBe(false);
    }
  });

  it("lasts about as long as observed (Mars roughly 2–3 months)", () => {
    const { start, end } = retrogradeSpan(mars);
    const days = (end - start) * 365.25;
    expect(days).toBeGreaterThan(60);
    expect(days).toBeLessThan(85);
  });

  it("lasts longer for more distant planets", () => {
    const length = (p: Planet) => {
      const { start, end } = retrogradeSpan(p);
      return end - start;
    };
    expect(length(mars)).toBeLessThan(length(jupiter));
    expect(length(jupiter)).toBeLessThan(length(saturn));
  });

  it("is centered on opposition", () => {
    const { start, end } = retrogradeSpan(mars);
    expect(Math.abs((start + end) / 2) * 365.25).toBeLessThan(3);
  });

  it("recurs every synodic period (Mars about 2.1 years)", () => {
    expect(synodicPeriod(mars)).toBeCloseTo(2.135, 2);
    const s = synodicPeriod(mars);
    expect(isRetrograde(mars, s)).toBe(true);
    expect(isRetrograde(mars, 2 * s)).toBe(true);
  });

  it("drifts east most of the time", () => {
    const s = synodicPeriod(mars);
    let eastward = 0;
    for (let i = 0; i < 1000; i++) if (longitudeRate(mars, (s * i) / 1000) > 0) eastward++;
    expect(eastward / 1000).toBeGreaterThan(0.85);
  });
});

describe("sky positions", () => {
  it("stay within a few degrees of the zodiac band", () => {
    for (const planet of [mars, jupiter, saturn]) {
      for (let t = 0; t < 3; t += 0.05) expect(Math.abs(skyPosition(planet, t).latitude)).toBeLessThan(8);
    }
  });

  it("never produce NaN", () => {
    for (const t of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const p = skyPosition(mars, t);
      expect(Number.isFinite(p.longitude) && Number.isFinite(p.latitude)).toBe(true);
      expect(Number.isFinite(longitudeRate(mars, t))).toBe(true);
    }
  });

  it("skyTrail marks the retrograde stretch", () => {
    const trail = skyTrail(mars, 0.3, 0.6, 120);
    expect(trail).toHaveLength(121);
    expect(trail.some((p) => p.retrograde)).toBe(true);
    expect(trail.some((p) => !p.retrograde)).toBe(true);
  });
});

describe("angleDifference", () => {
  it("takes the short way around", () => {
    expect(angleDifference(350, 10)).toBe(20);
    expect(angleDifference(10, 350)).toBe(-20);
    expect(angleDifference(0, 180)).toBe(180);
  });
});
