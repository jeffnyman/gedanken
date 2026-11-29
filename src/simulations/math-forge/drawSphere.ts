import { angleAt, arc, fromLatLon, type SphereTriangle, type Vec3 } from "../../math-forge/curvature/sphere";
import { colors } from "../../theme/tokens";
import { label, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Rotate so the triangle faces the viewer, tilted to show the pole. */
function project(p: Vec3, yaw: number, tilt: number): { x: number; y: number; front: boolean } {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy + p.y * sy;
  const y1 = -p.x * sy + p.y * cy;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const depth = x1 * ct + p.z * st;
  const up = -x1 * st + p.z * ct;
  return { x: y1, y: up, front: depth >= 0 };
}

export function drawSphere(ctx: CanvasRenderingContext2D, size: CanvasSize, triangle: SphereTriangle, spread: number): void {
  const radius = Math.min(size.width, size.height) * 0.4;
  const cx = size.width / 2;
  const cy = size.height / 2 + 10;
  const yaw = ((spread / 2) * Math.PI) / 180;
  const tilt = (25 * Math.PI) / 180;
  const toPx = (p: Vec3) => {
    const q = project(p, yaw, tilt);
    return { x: cx + q.x * radius, y: cy - q.y * radius, front: q.front };
  };

  ctx.setLineDash([]);
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Grid on the visible side.
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  const polyline = (points: Vec3[]) => {
    let drawing = false;
    ctx.beginPath();
    for (const p of points) {
      const q = toPx(p);
      if (!q.front) {
        drawing = false;
        continue;
      }
      if (!drawing) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
      drawing = true;
    }
    ctx.stroke();
  };
  for (let lat = -60; lat <= 60; lat += 30) {
    polyline(Array.from({ length: 121 }, (_, i) => fromLatLon(lat, i * 3)));
  }
  for (let lon = 0; lon < 360; lon += 30) {
    polyline(Array.from({ length: 61 }, (_, i) => fromLatLon(-90 + i * 3, lon)));
  }

  // The triangle: sides are great-circle arcs, the straightest paths on the surface.
  const corners = [triangle.a, triangle.b, triangle.c];
  strokeWith(ctx, colors.moving, 3);
  ctx.setLineDash([]);
  for (let i = 0; i < 3; i++) polyline(arc(corners[i]!, corners[(i + 1) % 3]!, 64));

  const angles = [
    angleAt(triangle.a, triangle.b, triangle.c),
    angleAt(triangle.b, triangle.c, triangle.a),
    angleAt(triangle.c, triangle.a, triangle.b),
  ];
  corners.forEach((corner, i) => {
    const q = toPx(corner);
    ctx.fillStyle = colors.moving.hex;
    ctx.beginPath();
    ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
    ctx.fill();
    const dx = q.x - cx;
    const dy = q.y - cy;
    const n = Math.hypot(dx, dy) || 1;
    label(ctx, `${angles[i]!.toFixed(1)}°`, q.x + (dx / n) * 26, q.y + (dy / n) * 18 - (i === 0 ? 8 : 0), undefined, "center");
  });

  label(ctx, "Triangle with straightest-possible sides (solid)", 12, 14, colors.moving);
  label(ctx, "Sphere, seen from outside (the ant can't)", 12, 34, undefined);
}
