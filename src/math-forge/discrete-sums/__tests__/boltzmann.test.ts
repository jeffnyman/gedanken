import { describe, expect, it } from "vitest";
import { modeShare } from "../../../physics/planck/blackbody";
import {
  MAX_CHUNK,
  MIN_CHUNK,
  boltzmannWeight,
  chunkedAverage,
  clampChunk,
  levelProbabilities,
  smoothAverage,
} from "../boltzmann";

describe("boltzmannWeight", () => {
  it("cuts the odds by e for each extra unit of energy", () => {
    expect(boltzmannWeight(0)).toBe(1);
    expect(boltzmannWeight(1) / boltzmannWeight(2)).toBeCloseTo(Math.E, 12);
  });

  it("is safe at the extremes", () => {
    expect(boltzmannWeight(1000)).toBe(0);
    expect(boltzmannWeight(-1)).toBe(1);
    expect(boltzmannWeight(Number.NaN)).toBe(1);
    expect(boltzmannWeight(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("smooth average (equipartition)", () => {
  it("is one typical energy: the weighted average of e^(−E) over all E", () => {
    const h = 0.0005;
    let weighted = 0;
    let total = 0;
    for (let E = h / 2; E < 60; E += h) {
      weighted += E * boltzmannWeight(E) * h;
      total += boltzmannWeight(E) * h;
    }
    expect(weighted / total).toBeCloseTo(smoothAverage(), 6);
  });
});

describe("chunked average", () => {
  it("matches the closed form ε / (e^ε − 1), the same share Planck's law uses", () => {
    for (const eps of [0.05, 0.5, 1, 3, 6]) expect(chunkedAverage(eps)).toBeCloseTo(modeShare(eps), 10);
  });

  it("approaches the smooth answer as chunks get tiny", () => {
    expect(chunkedAverage(MIN_CHUNK)).toBeGreaterThan(0.97);
  });

  it("collapses when one chunk costs much more than the typical energy", () => {
    expect(chunkedAverage(5)).toBeLessThan(0.05);
    expect(chunkedAverage(MAX_CHUNK)).toBeLessThan(0.02);
  });

  it("never exceeds the smooth average", () => {
    for (let eps = MIN_CHUNK; eps <= MAX_CHUNK; eps += 0.05) expect(chunkedAverage(eps)).toBeLessThan(1);
  });
});

describe("levelProbabilities", () => {
  it("sum to 1 over the whole ladder", () => {
    const p = levelProbabilities(0.5, 400);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });

  it("put almost everything on the bottom rung when chunks are costly", () => {
    expect(levelProbabilities(5, 3)[0]).toBeGreaterThan(0.99);
  });

  it("clamp chunk sizes", () => {
    expect(clampChunk(0)).toBe(MIN_CHUNK);
    expect(clampChunk(Number.NaN)).toBe(MIN_CHUNK);
    expect(clampChunk(99)).toBe(MAX_CHUNK);
    expect(levelProbabilities(1, -2)).toEqual([]);
  });
});
