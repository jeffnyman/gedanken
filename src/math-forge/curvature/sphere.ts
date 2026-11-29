/**
 * Triangles on a sphere: the simplest way to see what "curved" means from
 * the inside. Pure TypeScript: no DOM or React. The sphere has radius 1.
 *
 * Sides are great-circle arcs, the straightest possible paths on the
 * surface. On a flat sheet a triangle's angles add to 180°; on a sphere they
 * add to more, and the excess equals the triangle's area (Girard's theorem).
 */

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const DEG = Math.PI / 180;

export const MIN_SPREAD = 10;
export const MAX_SPREAD = 150;
export const MAX_LATITUDE = 85;

export function fromLatLon(latDeg: number, lonDeg: number): Vec3 {
  const lat = (Number.isFinite(latDeg) ? latDeg : 0) * DEG;
  const lon = (Number.isFinite(lonDeg) ? lonDeg : 0) * DEG;
  return { x: Math.cos(lat) * Math.cos(lon), y: Math.cos(lat) * Math.sin(lon), z: Math.sin(lat) };
}

const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const scale = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const normalize = (a: Vec3): Vec3 => {
  const n = Math.hypot(a.x, a.y, a.z) || 1;
  return scale(a, 1 / n);
};

/** Angle (degrees) at P between the great-circle arcs P→Q and P→R. */
export function angleAt(p: Vec3, q: Vec3, r: Vec3): number {
  const tq = normalize(sub(q, scale(p, dot(p, q))));
  const tr = normalize(sub(r, scale(p, dot(p, r))));
  return Math.acos(Math.min(1, Math.max(-1, dot(tq, tr)))) / DEG;
}

export function angleSum(a: Vec3, b: Vec3, c: Vec3): number {
  return angleAt(a, b, c) + angleAt(b, c, a) + angleAt(c, a, b);
}

/** Points along the great-circle arc from a to b (spherical interpolation). */
export function arc(a: Vec3, b: Vec3, steps = 48): Vec3[] {
  const omega = Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
  if (omega < 1e-9) return [a, b];
  const s = Math.sin(omega);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const k1 = Math.sin((1 - t) * omega) / s;
    const k2 = Math.sin(t * omega) / s;
    return { x: a.x * k1 + b.x * k2, y: a.y * k1 + b.y * k2, z: a.z * k1 + b.z * k2 };
  });
}

export interface SphereTriangle {
  readonly a: Vec3;
  readonly b: Vec3;
  readonly c: Vec3;
}

/**
 * The forge's triangle: one corner at the north pole, two on the circle of
 * latitude `baseLatitude`, `spread` degrees of longitude apart.
 */
export function poleTriangle(baseLatitude: number, spread: number): SphereTriangle {
  const lat = Math.min(Math.max(baseLatitude, 0), MAX_LATITUDE);
  const width = Math.min(Math.max(spread, MIN_SPREAD), MAX_SPREAD);
  return { a: { x: 0, y: 0, z: 1 }, b: fromLatLon(lat, 0), c: fromLatLon(lat, width) };
}

/** Area of a spherical triangle on the unit sphere (Girard): excess in radians. */
export function triangleArea(t: SphereTriangle): number {
  return (angleSum(t.a, t.b, t.c) - 180) * DEG;
}

/** Data the Math Forge challenges are judged on. */
export interface CurvatureSnapshot {
  readonly angleSum: number;
}
