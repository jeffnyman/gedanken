import { describe, expect, it } from "vitest";
import { content } from "..";
import { cannonballSnapshot, circularSpeed, EARTH_RADIUS, escapeSpeed, MOUNTAIN_HEIGHT } from "../../physics/newton/cannonball";
import { secantSnapshot } from "../../math-forge/derivatives/secant";
import { riemannSnapshot } from "../../math-forge/integrals/riemann";
import { derivatives, integrals, newton } from "../newton";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};
const launchRadius = EARTH_RADIUS + MOUNTAIN_HEIGHT;

describe("newton challenges", () => {
  const orbit = challenge(newton.challenges, "orbit");
  const circle = challenge(newton.challenges, "circle");

  it("orbit completes for bound shots that never land", () => {
    expect(orbit.isComplete(cannonballSnapshot(0))).toBe(false);
    expect(orbit.isComplete(cannonballSnapshot(0.5))).toBe(false);
    expect(orbit.isComplete(cannonballSnapshot(circularSpeed(launchRadius)))).toBe(true);
    expect(orbit.isComplete(cannonballSnapshot(escapeSpeed(launchRadius) + 0.01))).toBe(false);
  });

  it("circle completes only near circular speed, and is reachable on the 0.005 slider grid", () => {
    expect(circle.isComplete(cannonballSnapshot(circularSpeed(launchRadius)))).toBe(true);
    expect(circle.isComplete(cannonballSnapshot(0.955))).toBe(true);
    expect(circle.isComplete(cannonballSnapshot(0.98))).toBe(false);
    expect(circle.isComplete(cannonballSnapshot(0.92))).toBe(false);
  });
});

describe("derivatives challenge", () => {
  const match = challenge(derivatives.challenges, "tangent-match");

  it("needs a small, nonzero gap", () => {
    expect(match.isComplete(secantSnapshot(1.5, 0.5))).toBe(false);
    expect(match.isComplete(secantSnapshot(1.5, 0.05))).toBe(true);
    expect(match.isComplete(secantSnapshot(1.5, 0))).toBe(false);
  });

  it("cannot be met at the very start, where the instant speed is zero", () => {
    expect(match.isComplete(secantSnapshot(0, 0.001))).toBe(false);
  });
});

describe("integrals challenge", () => {
  const airSlices = challenge(integrals.challenges, "air-slices");

  it("needs the air curve and enough slices", () => {
    expect(airSlices.isComplete(riemannSnapshot("air", 50))).toBe(false);
    expect(airSlices.isComplete(riemannSnapshot("air", 80))).toBe(true);
    expect(airSlices.isComplete(riemannSnapshot("air", 200))).toBe(true);
    expect(airSlices.isComplete(riemannSnapshot("free-fall", 200))).toBe(false);
  });
});

describe("newton content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["newton", "derivatives", "integrals"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(newton.deepDive).toMatch(/^# One Gravity for Earth and Sky/);
    expect(derivatives.deepDive).toMatch(/^# Speed at an Instant/);
    expect(integrals.deepDive).toMatch(/^# Adding Up a Changing Speed/);
  });
});
