import { describe, expect, it } from "vitest";
import {
  H_OVER_K,
  MAX_TEMPERATURE,
  MIN_TEMPERATURE,
  WIEN_PEAK_X,
  brightness,
  chunkRatio,
  clampTemperature,
  glowAppearance,
  modeShare,
  peakFrequency,
  relativeTotalGlow,
} from "../blackbody";

/** ∫₀^∞ x³ / (e^x − 1) dx = π⁴ / 15, by a midpoint sum. */
function planckIntegral(upTo: number, steps: number): number {
  const h = upTo / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const x = (i + 0.5) * h;
    sum += x * x * modeShare(x) * h;
  }
  return sum;
}

describe("modeShare", () => {
  it("is the full classical share for cheap chunks", () => {
    expect(modeShare(0)).toBe(1);
    expect(modeShare(1e-12)).toBe(1);
    expect(modeShare(0.01)).toBeCloseTo(1 - 0.005, 4);
  });

  it("collapses for costly chunks (Boltzmann suppression)", () => {
    expect(modeShare(5)).toBeCloseTo(5 / (Math.exp(5) - 1), 12);
    expect(modeShare(20)).toBeLessThan(1e-7);
  });

  it("falls steadily as chunks get costlier", () => {
    let previous = 1.0000001;
    for (let x = 0.05; x < 30; x += 0.05) {
      const s = modeShare(x);
      expect(s).toBeLessThan(previous);
      previous = s;
    }
  });

  it("never returns NaN or Infinity", () => {
    for (const x of [-3, 0, 1e-300, 700, 701, 1e6, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const s = modeShare(x);
      expect(Number.isFinite(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });
});

describe("the ultraviolet catastrophe", () => {
  it("classical brightness keeps growing with frequency without limit", () => {
    const at = (nu: number) => brightness(nu, 5000, false);
    expect(at(2e15)).toBeGreaterThan(at(1e15));
    expect(at(1e17)).toBeGreaterThan(1000 * at(1e15));
  });

  it("quantized brightness rises, peaks, and falls back toward zero", () => {
    const at = (nu: number) => brightness(nu, 5000, true);
    const peak = peakFrequency(5000);
    expect(at(peak)).toBeGreaterThan(at(peak * 0.5));
    expect(at(peak)).toBeGreaterThan(at(peak * 2));
    expect(at(peak * 20)).toBeLessThan(1e-6 * at(peak));
  });

  it("agrees with the classical answer at low frequency", () => {
    const nu = 1e11;
    expect(brightness(nu, 5000, true) / brightness(nu, 5000, false)).toBeCloseTo(1, 2);
  });

  it("the total quantized glow is finite: π⁴/15", () => {
    expect(planckIntegral(60, 60000)).toBeCloseTo(Math.PI ** 4 / 15, 6);
  });
});

describe("Wien's peak", () => {
  it("is where x³/(e^x − 1) is largest", () => {
    const f = (x: number) => x * x * modeShare(x);
    expect(f(WIEN_PEAK_X)).toBeGreaterThan(f(WIEN_PEAK_X - 0.01));
    expect(f(WIEN_PEAK_X)).toBeGreaterThan(f(WIEN_PEAK_X + 0.01));
  });

  it("moves to higher frequency in step with temperature", () => {
    expect(peakFrequency(6000) / peakFrequency(3000)).toBeCloseTo(2, 12);
    expect(chunkRatio(peakFrequency(4000), 4000)).toBeCloseTo(WIEN_PEAK_X, 9);
  });

  it("puts the Sun's peak near 340 trillion waves per second", () => {
    expect(peakFrequency(5800) / 1e12).toBeCloseTo(341, -1);
  });
});

describe("guards", () => {
  it("clamps temperature", () => {
    expect(clampTemperature(10)).toBe(MIN_TEMPERATURE);
    expect(clampTemperature(1e6)).toBe(MAX_TEMPERATURE);
    expect(clampTemperature(Number.NaN)).toBe(MIN_TEMPERATURE);
  });

  it("handles zero and bad frequencies", () => {
    expect(chunkRatio(0, 3000)).toBe(0);
    expect(brightness(-5, 3000, true)).toBe(0);
    expect(brightness(Number.NaN, 3000, false)).toBe(0);
    expect(Number.isFinite(brightness(1e20, MIN_TEMPERATURE, true))).toBe(true);
  });

  it("uses the physical ratio h/k", () => {
    expect(H_OVER_K).toBeCloseTo(6.62607015e-34 / 1.380649e-23, 15);
  });
});

describe("glow", () => {
  it("brightens as the fourth power of temperature", () => {
    expect(relativeTotalGlow(2000)).toBe(16);
  });

  it("names the color in words", () => {
    expect(glowAppearance(1000).name).toBe("a dull red");
    expect(glowAppearance(5800).name).toBe("white");
  });
});
