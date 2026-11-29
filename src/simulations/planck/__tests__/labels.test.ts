import { describe, expect, it } from "vitest";
import { describeShare, describeTemperature } from "../labels";

describe("describeTemperature", () => {
  it("names nearby landmarks", () => {
    expect(describeTemperature(5800)).toBe("5,800 K (about the Sun's surface)");
    expect(describeTemperature(1000)).toBe("1,000 K (about an electric stove burner)");
  });

  it("gives just the number between landmarks", () => {
    expect(describeTemperature(4200)).toBe("4,200 K");
  });
});

describe("describeShare", () => {
  it.each([
    [0.58, "58%"],
    [0.005, "0.5%"],
    [0.0003, "0.03%"],
    [1e-9, "less than 0.01%"],
  ])("formats %s as %s", (share, text) => expect(describeShare(share)).toBe(text));
});
