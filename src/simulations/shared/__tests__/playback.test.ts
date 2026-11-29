import { describe, expect, it } from "vitest";
import { MAX_FRAME_SECONDS, SLOW_MOTION_FACTOR, simulationDelta } from "../playback";

describe("simulationDelta", () => {
  it("passes real time through while playing", () => {
    expect(simulationDelta(1 / 60, "playing")).toBeCloseTo(1 / 60);
  });

  it("runs at a quarter speed in slow motion", () => {
    expect(simulationDelta(0.02, "slow-motion")).toBeCloseTo(0.02 * SLOW_MOTION_FACTOR);
    expect(SLOW_MOTION_FACTOR).toBe(0.25);
  });

  it("stops time while paused", () => {
    expect(simulationDelta(0.02, "paused")).toBe(0);
  });

  it("clamps long gaps such as a backgrounded tab", () => {
    expect(simulationDelta(5, "playing")).toBe(MAX_FRAME_SECONDS);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0.1, 0])(
    "returns 0 for invalid delta %s",
    (dt) => {
      expect(simulationDelta(dt, "playing")).toBe(0);
    },
  );

  it("is frame-rate independent: one second of frames sums to one second", () => {
    for (const fps of [30, 60, 144]) {
      let total = 0;
      for (let i = 0; i < fps; i++) total += simulationDelta(1 / fps, "playing");
      expect(total).toBeCloseTo(1, 10);
    }
  });
});
