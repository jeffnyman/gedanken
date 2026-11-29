import { describe, expect, it } from "vitest";
import {
  G,
  MAST_HEIGHT,
  MAX_SHIP_SPEED,
  clampShipSpeed,
  fallTime,
  hasLanded,
  landingOffset,
  mastPosition,
  stoneInShoreFrame,
  toFrame,
  type Drop,
} from "../ship";

const drop: Drop = { time: 1, mastX: 5, shipSpeed: 6 };

describe("fallTime", () => {
  it("matches a free fall from the masthead", () => {
    expect(0.5 * G * fallTime() ** 2).toBeCloseTo(MAST_HEIGHT, 12);
  });

  it("is zero for no height", () => {
    expect(fallTime(0)).toBe(0);
    expect(fallTime(-3)).toBe(0);
  });
});

describe("clampShipSpeed", () => {
  it.each([
    [-1, 0],
    [Number.NaN, 0],
    [4, 4],
    [99, MAX_SHIP_SPEED],
  ])("clamps %s to %s", (input, expected) => expect(clampShipSpeed(input)).toBe(expected));
});

describe("the stone, seen from the shore", () => {
  it("starts at the masthead", () => {
    expect(stoneInShoreFrame(drop, drop.time, "galileo")).toEqual({ x: 5, y: MAST_HEIGHT });
  });

  it("traces a parabola: steady sideways, accelerating downward", () => {
    const at = (s: number) => stoneInShoreFrame(drop, drop.time + s, "galileo");
    expect(at(1).x - at(0).x).toBeCloseTo(at(1.5).x - at(0.5).x, 12);
    const drops = [1, 2, 3].map((k) => at((k - 1) * 0.5).y - at(k * 0.5).y);
    // Galileo's odd-number rule: falls in equal times go 1 : 3 : 5.
    expect(drops[1]! / drops[0]!).toBeCloseTo(3, 9);
    expect(drops[2]! / drops[0]!).toBeCloseTo(5, 9);
  });

  it("rides along with the ship after landing, keeping its place on the deck", () => {
    const landed = drop.time + fallTime();
    for (const model of ["galileo", "aristotle"] as const) {
      const offsetAt = (t: number) => stoneInShoreFrame(drop, t, model).x - mastPosition(drop.shipSpeed, t - drop.time) - drop.mastX;
      expect(offsetAt(landed + 3)).toBeCloseTo(offsetAt(landed), 9);
    }
  });

  it("stops at the deck", () => {
    expect(stoneInShoreFrame(drop, drop.time + 100, "galileo").y).toBeCloseTo(0, 9);
    expect(hasLanded(drop, drop.time + fallTime())).toBe(true);
    expect(hasLanded(drop, drop.time + fallTime() - 0.01)).toBe(false);
  });
});

describe("the stone, seen from the ship", () => {
  it("falls straight down beside the mast", () => {
    for (const s of [0, 0.4, 1.2, fallTime()]) {
      const t = drop.time + s;
      const p = toFrame(stoneInShoreFrame(drop, t, "galileo"), "ship", drop.shipSpeed, t);
      expect(p.x).toBeCloseTo(drop.mastX - mastPosition(drop.shipSpeed, drop.time), 9);
    }
  });

  it("falls the same way at any steady speed: motion can't be detected from inside", () => {
    const fallFrom = (shipSpeed: number) => {
      const d: Drop = { time: 0, mastX: 0, shipSpeed };
      return [0.3, 0.9, 1.7].map((t) => toFrame(stoneInShoreFrame(d, t, "galileo"), "ship", shipSpeed, t));
    };
    expect(fallFrom(0)).toEqual(fallFrom(MAX_SHIP_SPEED).map((p) => ({ x: expect.closeTo(p.x, 9), y: p.y })));
    for (const p of fallFrom(MAX_SHIP_SPEED)) expect(p.x).toBeCloseTo(0, 9);
  });
});

describe("landingOffset", () => {
  it("lands at the foot of the mast (Galileo)", () => {
    expect(landingOffset(drop, "galileo")).toBeCloseTo(0, 9);
  });

  it("would be left behind by the ship's travel during the fall (Aristotle)", () => {
    expect(landingOffset(drop, "aristotle")).toBeCloseTo(-drop.shipSpeed * fallTime(), 9);
  });

  it("makes no difference when the ship is at rest", () => {
    const still: Drop = { ...drop, shipSpeed: 0 };
    expect(landingOffset(still, "aristotle")).toBeCloseTo(landingOffset(still, "galileo"), 12);
  });
});
