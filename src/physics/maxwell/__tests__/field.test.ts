import { describe, expect, it } from "vitest";
import {
  WAVE_SPEED,
  arrivalTime,
  fieldLine,
  historyMotion,
  joltMotion,
  retardedPosition,
  rippleStrength,
  shakeMotion,
  wavelength,
} from "../field";

const still = () => 0;

describe("arrivalTime", () => {
  it("takes distance ÷ speed: the news is never instant", () => {
    expect(arrivalTime(2, 3)).toBe(2 + 3 / WAVE_SPEED);
    expect(arrivalTime(2, 0)).toBe(2);
    expect(arrivalTime(2, -1)).toBe(2);
  });
});

describe("field lines", () => {
  it("are straight rays from a charge that has never moved", () => {
    for (const p of fieldLine(still, 5, Math.PI / 3, 4, 20)) {
      expect(Math.atan2(p.y, p.x)).toBeCloseTo(p.x === 0 && p.y === 0 ? 0 : Math.PI / 3, 9);
    }
  });

  it("after a jolt, point from the new position inside the news front and the old one outside", () => {
    const motion = joltMotion(0, 1, 0.1);
    const now = 2;
    const insideOrigin = retardedPosition(motion, now, 1);
    const outsideOrigin = retardedPosition(motion, now, 3);
    expect(insideOrigin).toBeCloseTo(1, 12);
    expect(outsideOrigin).toBeCloseTo(0, 12);
  });

  it("carry the kink outward at the wave speed", () => {
    const motion = joltMotion(0, 1, 0.1);
    const kinkRadius = (now: number) => {
      const line = fieldLine(motion, now, Math.PI / 2, 6, 600);
      const kink = line.findIndex((p) => Math.abs(p.x) < 0.5);
      return Math.hypot(line[kink]!.x, line[kink]!.y);
    };
    expect(kinkRadius(3) - kinkRadius(2)).toBeCloseTo(WAVE_SPEED, 1);
  });

  it("never contain NaN", () => {
    const bad = () => Number.NaN;
    for (const p of fieldLine(bad, 1, 0.5, 3, 10)) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
  });
});

describe("motions", () => {
  it("jolt moves smoothly from 0 to the full distance", () => {
    const m = joltMotion(1, 2, 0.5);
    expect(m(0)).toBe(0);
    expect(m(1.25)).toBeCloseTo(1, 12);
    expect(m(5)).toBe(2);
  });

  it("shaking starts at rest and repeats every 1/f seconds", () => {
    const m = shakeMotion(1, 0.3, 2);
    expect(m(0.5)).toBe(0);
    expect(m(1.1)).toBeCloseTo(m(1.6), 12);
  });
});

describe("wavelength", () => {
  it("is speed ÷ frequency, so faster shaking packs ripples closer", () => {
    expect(wavelength(0.5)).toBe(2 * WAVE_SPEED);
    expect(wavelength(2) * 2).toBeCloseTo(WAVE_SPEED, 12);
    expect(wavelength(1)).toBeGreaterThan(wavelength(2));
  });

  it("is infinite for no shaking", () => {
    expect(wavelength(0)).toBe(Number.POSITIVE_INFINITY);
    expect(wavelength(Number.NaN)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("rippleStrength", () => {
  it("is strongest at right angles to the shaking and zero along it", () => {
    expect(rippleStrength(Math.PI / 2)).toBe(1);
    expect(rippleStrength(0)).toBe(0);
    expect(rippleStrength(Math.PI)).toBeCloseTo(0, 12);
  });
});

describe("historyMotion", () => {
  const samples = [
    { t: 0, x: 0 },
    { t: 1, x: 2 },
    { t: 3, x: -2 },
  ];
  const motion = historyMotion(samples);

  it("interpolates between samples", () => {
    expect(motion(0.5)).toBe(1);
    expect(motion(2)).toBe(0);
  });

  it("holds the first and last positions outside the record", () => {
    expect(motion(-5)).toBe(0);
    expect(motion(10)).toBe(-2);
  });

  it("handles an empty record and bad times", () => {
    expect(historyMotion([])(1)).toBe(0);
    expect(motion(Number.NaN)).toBe(0);
  });
});
