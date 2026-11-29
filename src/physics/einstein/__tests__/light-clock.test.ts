import { describe, expect, it } from "vitest";
import {
  MAX_SPEED,
  TICK_DURATION,
  advanceLightClock,
  clampSpeed,
  classicalPulseSpeed,
  initialLightClockState,
  lightClockSnapshot,
  lorentzFactor,
  pulseHeight,
  speedForLorentzFactor,
  tickCount,
} from "../light-clock";

describe("clampSpeed", () => {
  it.each([
    [0.5, 0.5],
    [-0.5, 0.5],
    [1, MAX_SPEED],
    [2, MAX_SPEED],
    [Number.POSITIVE_INFINITY, MAX_SPEED],
    [Number.NaN, 0],
  ])("clamps %s to %s", (input, expected) => {
    expect(clampSpeed(input)).toBe(expected);
  });
});

describe("lorentzFactor", () => {
  it("is 1 at rest", () => {
    expect(lorentzFactor(0)).toBe(1);
  });

  it.each([
    [0.6, 1.25],
    [0.8, 5 / 3],
    [Math.sqrt(3) / 2, 2],
  ])("matches the known value at v = %s", (v, gamma) => {
    expect(lorentzFactor(v)).toBeCloseTo(gamma, 12);
  });

  it("increases with speed", () => {
    let previous = 0;
    for (let v = 0; v <= MAX_SPEED; v += 0.005) {
      const gamma = lorentzFactor(v);
      expect(gamma).toBeGreaterThan(previous);
      previous = gamma;
    }
  });

  it("stays finite at and beyond the speed of light", () => {
    for (const v of [MAX_SPEED, 1, 5, Number.POSITIVE_INFINITY]) {
      const gamma = lorentzFactor(v);
      expect(Number.isFinite(gamma)).toBe(true);
      expect(gamma).toBeCloseTo(lorentzFactor(MAX_SPEED), 12);
    }
  });

  it("is never NaN", () => {
    expect(lorentzFactor(Number.NaN)).toBe(1);
  });
});

describe("speedForLorentzFactor", () => {
  it("inverts lorentzFactor", () => {
    for (const v of [0, 0.1, 0.5, 0.866, 0.99]) {
      expect(speedForLorentzFactor(lorentzFactor(v))).toBeCloseTo(v, 10);
    }
  });

  it("handles out-of-range input", () => {
    expect(speedForLorentzFactor(0.5)).toBe(0);
    expect(speedForLorentzFactor(Number.NaN)).toBe(0);
    expect(speedForLorentzFactor(Number.POSITIVE_INFINITY)).toBe(MAX_SPEED);
    expect(speedForLorentzFactor(1e9)).toBe(MAX_SPEED);
  });
});

describe("pulseHeight", () => {
  it("bounces between the mirrors", () => {
    expect(pulseHeight(0)).toBe(0);
    expect(pulseHeight(0.5)).toBe(0.5);
    expect(pulseHeight(1)).toBe(1);
    expect(pulseHeight(1.5)).toBe(0.5);
    expect(pulseHeight(TICK_DURATION)).toBe(0);
  });

  it("stays between the mirrors for any time", () => {
    for (const t of [-7.3, -1, 0.01, 3.7, 1e6 + 0.3]) {
      const h = pulseHeight(t);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(1);
    }
    expect(pulseHeight(Number.NaN)).toBe(0);
  });

  it("moves at the speed of light (one mirror gap per time unit)", () => {
    const dt = 1e-3;
    expect(Math.abs(pulseHeight(0.3 + dt) - pulseHeight(0.3)) / dt).toBeCloseTo(1, 6);
  });
});

describe("tickCount", () => {
  it("counts completed round trips", () => {
    expect(tickCount(0)).toBe(0);
    expect(tickCount(1.99)).toBe(0);
    expect(tickCount(2)).toBe(1);
    expect(tickCount(9)).toBe(4);
    expect(tickCount(-3)).toBe(0);
    expect(tickCount(Number.NaN)).toBe(0);
  });
});

describe("advanceLightClock", () => {
  it("leaves both clocks in step at rest", () => {
    const state = advanceLightClock(initialLightClockState, 10, 0);
    expect(state.shipTime).toBe(state.labTime);
    expect(state.shipPosition).toBe(0);
  });

  it("slows the moving clock by the Lorentz factor", () => {
    const state = advanceLightClock(initialLightClockState, 20, 0.8);
    expect(state.labTime / state.shipTime).toBeCloseTo(5 / 3, 12);
    expect(state.shipPosition).toBeCloseTo(16, 12);
  });

  it("is frame-rate independent", () => {
    let small = initialLightClockState;
    for (let i = 0; i < 600; i++) small = advanceLightClock(small, 1 / 60, 0.6);
    const big = advanceLightClock(initialLightClockState, 10, 0.6);
    expect(small.labTime).toBeCloseTo(big.labTime, 9);
    expect(small.shipTime).toBeCloseTo(big.shipTime, 9);
    expect(small.shipPosition).toBeCloseTo(big.shipPosition, 9);
  });

  it("never lets the moving clock's reading jump when speed changes", () => {
    const before = advanceLightClock(initialLightClockState, 5, 0.9);
    const after = advanceLightClock(before, 1e-6, 0);
    expect(after.shipTime - before.shipTime).toBeCloseTo(1e-6, 12);
  });

  it("ignores invalid time steps", () => {
    for (const dt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(advanceLightClock(initialLightClockState, dt, 0.5)).toBe(initialLightClockState);
    }
  });

  it("the moving clock never ticks more than the resting one", () => {
    let state = initialLightClockState;
    for (let i = 0; i < 1000; i++) {
      state = advanceLightClock(state, 0.05, (i % 200) / 200);
      expect(tickCount(state.shipTime)).toBeLessThanOrEqual(tickCount(state.labTime));
    }
  });
});

describe("the light-clock triangle", () => {
  it("light covers the slanted path at exactly c in the rest frame", () => {
    for (const v of [0, 0.3, 0.6, 0.866, MAX_SPEED]) {
      const halfTick = lorentzFactor(v); // lab time for the pulse to cross the clock once
      const horizontal = v * halfTick;
      const vertical = 1;
      const path = Math.hypot(horizontal, vertical);
      expect(path / halfTick).toBeCloseTo(1, 12);
    }
  });

  it("classical absolute time would need light faster than c", () => {
    expect(classicalPulseSpeed(0)).toBe(1);
    expect(classicalPulseSpeed(0.6)).toBeCloseTo(Math.sqrt(1.36), 12);
    expect(classicalPulseSpeed(0.3)).toBeGreaterThan(1);
  });
});

describe("lightClockSnapshot", () => {
  it("clamps speed and reports the matching Lorentz factor", () => {
    expect(lightClockSnapshot(2)).toEqual({ speed: MAX_SPEED, lorentzFactor: lorentzFactor(MAX_SPEED) });
  });
});
