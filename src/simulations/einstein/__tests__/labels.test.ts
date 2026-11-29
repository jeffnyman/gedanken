import { describe, expect, it } from "vitest";
import { describeSpeed, ticks } from "../labels";

describe("describeSpeed", () => {
  it("matches the house style for plain-English units", () => {
    expect(describeSpeed(Math.sqrt(3) / 2)).toBe("86.6% speed of light (2.0x slower clock)");
    expect(describeSpeed(0.87)).toBe("87% speed of light (2.0x slower clock)");
    expect(describeSpeed(0.995)).toBe("99.5% speed of light (10.0x slower clock)");
  });

  it("describes rest without a slowdown", () => {
    expect(describeSpeed(0)).toBe("At rest (clock ticks normally)");
  });
});

describe("ticks", () => {
  it("pluralizes", () => {
    expect(ticks(1)).toBe("1 tick");
    expect(ticks(0)).toBe("0 ticks");
    expect(ticks(4)).toBe("4 ticks");
  });
});
