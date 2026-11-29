import { describe, expect, it } from "vitest";
import { describeFrequency, describeLength } from "../format";

describe("describeLength", () => {
  it.each([
    [550e-9, "550 nanometers"],
    [0.025, "2.5 centimeters"],
    [300, "300 meters"],
    [1500, "1.5 kilometers"],
    [1e-12, "1 picometer"],
    [12e-6, "12 micrometers"],
  ])("describes %s m as %s", (m, text) => expect(describeLength(m)).toBe(text));

  it("handles nonsense", () => {
    expect(describeLength(0)).toBe("no length");
    expect(describeLength(Number.NaN)).toBe("no length");
  });
});

describe("describeFrequency", () => {
  it.each([
    [545e12, "545 trillion waves per second"],
    [1e9, "1 billion waves per second"],
    [2.5, "2.5 waves per second"],
    [3e20, "300 quintillion waves per second"],
  ])("describes %s Hz as %s", (hz, text) => expect(describeFrequency(hz)).toBe(text));

  it("handles nonsense", () => {
    expect(describeFrequency(0)).toBe("no waves");
  });
});
