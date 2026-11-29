import { describe, expect, it } from "vitest";
import { BANDS, SPEED_OF_LIGHT, bandOf, displacement, lightFrequency, waveSpeed } from "../waves";

describe("waveSpeed", () => {
  it("is frequency × wavelength", () => {
    expect(waveSpeed(2, 1)).toBe(2);
    expect(waveSpeed(0.5, 4)).toBe(2);
    expect(waveSpeed(Number.NaN, 1)).toBe(0);
    expect(waveSpeed(-1, 3)).toBe(0);
  });
});

describe("displacement", () => {
  it("moves a crest forward by exactly the wave speed each second", () => {
    const f = 1.5;
    const w = 2;
    const v = waveSpeed(f, w);
    for (const x of [0.1, 0.7, 1.9]) {
      expect(displacement(f, w, x + v * 1, 1)).toBeCloseTo(displacement(f, w, x, 0), 9);
    }
  });

  it("repeats every wavelength along the rope", () => {
    expect(displacement(1, 2, 0.3, 0.2)).toBeCloseTo(displacement(1, 2, 2.3, 0.2), 9);
  });

  it("is zero for a meaningless wavelength", () => {
    expect(displacement(1, 0, 0.3, 0)).toBe(0);
  });
});

describe("light", () => {
  it("has frequency c ÷ wavelength", () => {
    expect(lightFrequency(500e-9)).toBeCloseTo(SPEED_OF_LIGHT / 500e-9, 0);
    expect(lightFrequency(0)).toBe(Number.POSITIVE_INFINITY);
  });

  it("places wavelengths in the right bands", () => {
    expect(bandOf(550e-9).band).toBe("visible");
    expect(bandOf(1e-10).band).toBe("x-ray");
    expect(bandOf(1e-13).band).toBe("gamma");
    expect(bandOf(1e-5).band).toBe("infrared");
    expect(bandOf(0.01).band).toBe("microwave");
    expect(bandOf(100).band).toBe("radio");
    expect(bandOf(200e-9).band).toBe("ultraviolet");
  });

  it("lists bands from shortest to longest wavelength", () => {
    for (let i = 1; i < BANDS.length; i++) expect(BANDS[i]!.maxWavelength).toBeGreaterThan(BANDS[i - 1]!.maxWavelength);
  });
});
