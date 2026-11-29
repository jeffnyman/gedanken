import { describe, expect, it } from "vitest";
import { describeLaunchSpeed, describeOutcome } from "../labels";

describe("describeLaunchSpeed", () => {
  it("shows km/s and rounded mph", () => {
    expect(describeLaunchSpeed(1)).toBe("7.9 km/s (17,700 mph)");
    expect(describeLaunchSpeed(0.5)).toBe("4.0 km/s (8,800 mph)");
  });

  it("describes a drop at zero speed", () => {
    expect(describeLaunchSpeed(0)).toBe("0 km/s (just dropped, like an apple)");
  });
});

describe("describeOutcome", () => {
  it("covers every outcome", () => {
    expect(describeOutcome("lands")).toMatch(/landed/);
    expect(describeOutcome("orbits")).toMatch(/orbit/);
    expect(describeOutcome("escapes")).toMatch(/got away/);
  });
});
