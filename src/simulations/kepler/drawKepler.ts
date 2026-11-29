import {
  MARS,
  TYCHO_ACCURACY_ARCMIN,
  orbitPosition,
  trialCurve,
  type Point,
  type TrialOrbit,
} from "../../physics/kepler/orbit";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Misses are a few thousandths of an AU, so they are drawn this many times larger. */
export const MISS_MAGNIFICATION = 40;
const WEDGES = 12;

export function drawKepler(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  points: readonly Point[],
  orbit: TrialOrbit,
  largestMiss: number,
  showWedges: boolean,
  t: number,
): void {
  const scale = (Math.min(size.width * 0.8, size.height) / 2 - 30) / (MARS.a * (1 + MARS.e) * 1.02);
  const cx = size.width / 2 + MARS.a * MARS.e * scale * 0.5;
  const cy = size.height / 2;
  const toPx = (p: Point) => ({ x: cx + p.x * scale, y: cy - p.y * scale });

  // Equal-time wedges on the true orbit: same area, very different shapes.
  if (showWedges) {
    for (let k = 0; k < WEDGES; k++) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let i = 0; i <= 24; i++) {
        const p = toPx(orbitPosition(MARS.a, MARS.e, MARS.period, ((k + i / 24) / WEDGES) * MARS.period));
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = k % 2 === 0 ? "rgba(52, 211, 153, 0.28)" : "rgba(52, 211, 153, 0.12)";
      ctx.fill();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(52, 211, 153, 0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // The trial orbit: rose and dashed while it fails Tycho's test, amber once it passes.
  const fits = largestMiss <= TYCHO_ACCURACY_ARCMIN;
  strokeWith(ctx, fits ? colors.moving : colors.failure, 2);
  if (fits) ctx.setLineDash([]);
  const curve = trialCurve(orbit, 720);
  ctx.beginPath();
  curve.forEach((p, i) => {
    const q = toPx(p);
    if (i === 0) ctx.moveTo(q.x, q.y);
    else ctx.lineTo(q.x, q.y);
  });
  ctx.closePath();
  ctx.stroke();

  // Each observed position, with its miss drawn magnified.
  for (const p of points) {
    let nearest = curve[0]!;
    let best = Number.POSITIVE_INFINITY;
    for (const q of curve) {
      const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
      if (d < best) {
        best = d;
        nearest = q;
      }
    }
    const a = toPx(p);
    const b = toPx({
      x: p.x + (nearest.x - p.x) * MISS_MAGNIFICATION,
      y: p.y + (nearest.y - p.y) * MISS_MAGNIFICATION,
    });
    if (!fits) {
      strokeWith(ctx, colors.failure, 1.5);
      ctx.setLineDash([]);
      line(ctx, a.x, a.y, b.x, b.y);
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    line(ctx, a.x - 5, a.y, a.x + 5, a.y);
    line(ctx, a.x, a.y - 5, a.x, a.y + 5);
  }

  // Mars on its true path, and the Sun.
  const mars = toPx(orbitPosition(MARS.a, MARS.e, MARS.period, t));
  dot(ctx, mars.x, mars.y, 6, colors.moving.hex);
  label(ctx, "Mars", mars.x + 10, mars.y - 10, colors.moving);
  dot(ctx, cx, cy, 9, "#fde68a");
  label(ctx, "Sun", cx, cy + 20, undefined, "center");

  label(ctx, "+ Mars's observed positions", 12, 14, undefined);
  label(ctx, fits ? "Trial orbit fits (solid)" : `Trial orbit misses (dashed; misses drawn ${MISS_MAGNIFICATION}× larger)`, 12, 34, fits ? colors.moving : colors.failure);
  if (showWedges) label(ctx, "Equal-time wedges: equal areas", 12, 54, colors.light);
}
