import { describe, expect, it } from "vitest";
import { MAX_LATITUDE, angleAt, angleSum, arc, fromLatLon, poleTriangle, triangleArea } from "../sphere";

describe("angles on a sphere", () => {
  it("the octant triangle has three right angles: 270°", () => {
    const t = poleTriangle(0, 90);
    expect(angleAt(t.a, t.b, t.c)).toBeCloseTo(90, 9);
    expect(angleAt(t.b, t.c, t.a)).toBeCloseTo(90, 9);
    expect(angleSum(t.a, t.b, t.c)).toBeCloseTo(270, 9);
  });

  it("a tiny triangle is almost flat: about 180°", () => {
    const t = poleTriangle(MAX_LATITUDE, 10);
    expect(angleSum(t.a, t.b, t.c)).toBeGreaterThan(180);
    expect(angleSum(t.a, t.b, t.c)).toBeLessThan(181);
  });

  it("the excess grows with the triangle", () => {
    const sumOf = (t: ReturnType<typeof poleTriangle>) => angleSum(t.a, t.b, t.c);
    expect(sumOf(poleTriangle(30, 60))).toBeGreaterThan(sumOf(poleTriangle(60, 60)));
  });

  it("the angle at the pole equals the longitude spread", () => {
    const t = poleTriangle(20, 70);
    expect(angleAt(t.a, t.b, t.c)).toBeCloseTo(70, 9);
  });
});

describe("Girard's theorem", () => {
  it("the octant's excess equals its area, one eighth of the sphere", () => {
    expect(triangleArea(poleTriangle(0, 90))).toBeCloseTo((4 * Math.PI) / 8, 9);
  });

  it("matches the area found by sampling the sphere", () => {
    const t = poleTriangle(10, 80);
    // Inside test: on the same side of all three great-circle planes as the opposite corner.
    const cross = (u: { x: number; y: number; z: number }, v: { x: number; y: number; z: number }) => ({
      x: u.y * v.z - u.z * v.y,
      y: u.z * v.x - u.x * v.z,
      z: u.x * v.y - u.y * v.x,
    });
    const dot = (u: { x: number; y: number; z: number }, v: { x: number; y: number; z: number }) =>
      u.x * v.x + u.y * v.y + u.z * v.z;
    const planes = [cross(t.a, t.b), cross(t.b, t.c), cross(t.c, t.a)];
    const signs = [dot(planes[0]!, t.c), dot(planes[1]!, t.a), dot(planes[2]!, t.b)].map(Math.sign);
    let inside = 0;
    const n = 400;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const z = -1 + (2 * (i + 0.5)) / n;
        const lon = (2 * Math.PI * (j + 0.5)) / n;
        const r = Math.sqrt(1 - z * z);
        const p = { x: r * Math.cos(lon), y: r * Math.sin(lon), z };
        if (planes.every((plane, k) => Math.sign(dot(plane, p)) === signs[k])) inside++;
      }
    }
    expect((inside / (n * n)) * 4 * Math.PI).toBeCloseTo(triangleArea(t), 1);
  });
});

describe("helpers", () => {
  it("arcs stay on the sphere and connect their ends", () => {
    const a = fromLatLon(10, 0);
    const b = fromLatLon(40, 70);
    const points = arc(a, b, 20);
    for (const p of points) expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(1, 12);
    expect(points[0]!.x).toBeCloseTo(a.x, 12);
    expect(points.at(-1)!.z).toBeCloseTo(b.z, 12);
  });

  it("clamp the triangle's shape and bad input", () => {
    expect(poleTriangle(99, 999).c.z).toBeCloseTo(fromLatLon(MAX_LATITUDE, 0).z, 12);
    const p = fromLatLon(Number.NaN, Number.NaN);
    expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
  });
});
