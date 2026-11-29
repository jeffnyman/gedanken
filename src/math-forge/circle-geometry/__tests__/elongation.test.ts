import { describe, expect, it } from "vitest";
import {
  INNER_PLANETS,
  angleAtGreatestElongation,
  elongationAt,
  elongationSnapshot,
  greatestElongation,
  radiusFromElongation,
} from "../elongation";

const venus = INNER_PLANETS.venus.radius;

describe("elongationAt", () => {
  it("is zero when the planet lines up with the Sun", () => {
    expect(elongationAt(venus, 0)).toBeCloseTo(0, 9);
    expect(elongationAt(venus, 180)).toBeCloseTo(0, 9);
  });

  it("never exceeds the greatest elongation", () => {
    const greatest = greatestElongation(venus);
    for (let a = 0; a < 360; a += 0.5) expect(elongationAt(venus, a)).toBeLessThanOrEqual(greatest + 1e-9);
  });

  it("reaches it where the sight line grazes the orbit", () => {
    expect(elongationAt(venus, angleAtGreatestElongation(venus))).toBeCloseTo(greatestElongation(venus), 9);
  });

  it("is symmetric east and west of the Sun", () => {
    expect(elongationAt(venus, 40)).toBeCloseTo(elongationAt(venus, -40), 12);
  });

  it("stays finite for bad input", () => {
    expect(Number.isFinite(elongationAt(Number.NaN, Number.NaN))).toBe(true);
    expect(Number.isFinite(elongationAt(5, 30))).toBe(true);
  });
});

describe("greatest elongation", () => {
  it("matches the observed values: Venus about 46°, Mercury about 23°", () => {
    expect(greatestElongation(venus)).toBeCloseTo(46.3, 1);
    expect(greatestElongation(INNER_PLANETS.mercury.radius)).toBeCloseTo(22.8, 1);
  });

  it("gives back the orbit radius through the sine ratio", () => {
    for (const r of [0.2, 0.387, 0.723, 0.9]) expect(radiusFromElongation(greatestElongation(r))).toBeCloseTo(r, 12);
  });

  it("radiusFromElongation clamps nonsense", () => {
    expect(radiusFromElongation(Number.NaN)).toBe(0);
    expect(radiusFromElongation(200)).toBe(1);
  });
});

describe("elongationSnapshot", () => {
  it("reports the current and greatest angles", () => {
    const s = elongationSnapshot("venus", angleAtGreatestElongation(venus));
    expect(s.elongation).toBeCloseTo(s.greatest, 9);
  });
});
