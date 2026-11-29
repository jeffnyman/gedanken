import { CONE_HALF_ANGLE, conicKind, conicPoints, eccentricityForTilt } from "../../math-forge/conics/conics";
import { orbitPosition } from "../../physics/kepler/orbit";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Eccentricity of the exaggerated orbit used for the equal-area panel. */
export const DEMO_ECCENTRICITY = 0.6;
export const WINDOW_WIDTH = 0.1;

const KIND_LABELS = { circle: "Circle", ellipse: "Ellipse", parabola: "Parabola", hyperbola: "Hyperbola" } as const;

function drawCone(ctx: CanvasRenderingContext2D, x0: number, width: number, height: number, tiltDeg: number): void {
  const apexX = x0 + width / 2;
  const apexY = height * 0.42;
  const reach = height;
  const slope = Math.tan((CONE_HALF_ANGLE * Math.PI) / 180);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, 0, width, height);
  ctx.clip();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  line(ctx, apexX - slope * reach, apexY - reach, apexX + slope * reach, apexY + reach);
  line(ctx, apexX + slope * reach, apexY - reach, apexX - slope * reach, apexY + reach);
  ctx.globalAlpha = 0.4;
  ctx.setLineDash([3, 4]);
  line(ctx, apexX, 0, apexX, height);
  ctx.globalAlpha = 1;

  // The cutting plane, seen edge-on, through a point on the axis below the apex.
  const pivotY = apexY + height * 0.25;
  const angle = (tiltDeg * Math.PI) / 180;
  const dirX = Math.cos(angle);
  const dirY = -Math.sin(angle);
  strokeWith(ctx, colors.moving, 2);
  line(ctx, apexX - dirX * width, pivotY - dirY * width, apexX + dirX * width, pivotY + dirY * width);

  // The slice itself: the part of the plane inside the cone, in the same color as the curve it makes.
  const crossings = [-1, 1]
    .map((side) => {
      // Cone line through the apex: (apexX + side·slope·u, apexY + u). Solve against the plane line.
      const denominator = dirX - side * slope * dirY;
      if (Math.abs(denominator) < 1e-9) return undefined;
      const u = (dirX * (pivotY - apexY)) / denominator;
      return { x: apexX + side * slope * u, y: apexY + u };
    })
    .filter((p): p is { x: number; y: number } => p !== undefined);
  const lower = crossings.filter((p) => p.y >= apexY);
  strokeWith(ctx, colors.light, 4);
  ctx.setLineDash([]);
  if (lower.length === 2) {
    line(ctx, lower[0]!.x, lower[0]!.y, lower[1]!.x, lower[1]!.y);
  } else if (lower.length === 1) {
    const start = lower[0]!;
    const sign = start.x < apexX ? 1 : -1;
    line(ctx, start.x, start.y, start.x + sign * dirX * width * 2, start.y + sign * dirY * width * 2);
  }
  ctx.restore();
  label(ctx, "Cone, seen from the side", x0 + 10, 14, undefined);
  label(ctx, `Cutting plane, tilted ${tiltDeg.toFixed(1)}° (dotted)`, x0 + 10, 34, colors.moving);
  label(ctx, "The slice (solid)", x0 + 10, 54, colors.light);
}

function drawCurve(ctx: CanvasRenderingContext2D, x0: number, width: number, height: number, e: number): void {
  const kind = conicKind(e);
  const p = 1;
  // Very long ellipses (and anything at or near e = 1, where rounding can land just below 1) use the open-curve layout.
  const closedLayout = e < 0.9;
  const span = closedLayout ? p / (1 - e) + p / (1 + e) : 6;
  const scale = Math.min((width - 40) / Math.min(span, 7), (height - 80) / 3.2);
  const focusX = x0 + width / 2 + (closedLayout ? ((p / (1 - e) - p / (1 + e)) / 2) * scale : -scale);
  const focusY = height / 2 + 10;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, 0, width, height);
  ctx.clip();
  strokeWith(ctx, colors.light, 2.5);
  ctx.beginPath();
  conicPoints(e, p, 8).forEach((q, i) => {
    const x = focusX + q.x * scale;
    const y = focusY - q.y * scale;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  dot(ctx, focusX, focusY, 4, "#fde68a");
  label(ctx, "focus", focusX + 8, focusY + 12, undefined);
  ctx.restore();
  label(ctx, `The slice: ${KIND_LABELS[kind]}`, x0 + 10, 14, colors.light);
  label(ctx, `eccentricity ${e.toFixed(3)}`, x0 + 10, 34, undefined);
}

function drawWindow(ctx: CanvasRenderingContext2D, x0: number, width: number, height: number, center: number): void {
  const e = DEMO_ECCENTRICITY;
  const scale = Math.min((width - 40) / 2.1, (height - 90) / (2 * Math.sqrt(1 - e * e)));
  const sunX = x0 + width / 2 + e * scale;
  const sunY = height / 2 + 10;
  const at = (fraction: number) => {
    const p = orbitPosition(1, e, 1, fraction);
    return { x: sunX + p.x * scale, y: sunY - p.y * scale };
  };
  ctx.setLineDash([]);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const q = at(i / 200);
    if (i === 0) ctx.moveTo(q.x, q.y);
    else ctx.lineTo(q.x, q.y);
  }
  ctx.stroke();

  const start = center - WINDOW_WIDTH / 2;
  ctx.beginPath();
  ctx.moveTo(sunX, sunY);
  for (let i = 0; i <= 40; i++) {
    const q = at(start + (WINDOW_WIDTH * i) / 40);
    ctx.lineTo(q.x, q.y);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
  ctx.fill();
  strokeWith(ctx, colors.moving, 4);
  ctx.setLineDash([]);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const q = at(start + (WINDOW_WIDTH * i) / 40);
    if (i === 0) ctx.moveTo(q.x, q.y);
    else ctx.lineTo(q.x, q.y);
  }
  ctx.stroke();
  dot(ctx, sunX, sunY, 7, "#fde68a");
  label(ctx, "Sun", sunX + 10, sunY + 14, undefined);
  label(ctx, "One tenth of an orbit's time", x0 + 10, 14, colors.light);
  label(ctx, "Distance covered (thick)", x0 + 10, 34, colors.moving);
}

export function drawConics(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  tiltDeg: number,
  windowCenter: number,
): void {
  const third = size.width / 3;
  drawCone(ctx, 0, third, size.height, tiltDeg);
  drawCurve(ctx, third, third, size.height, eccentricityForTilt(tiltDeg));
  drawWindow(ctx, third * 2, third, size.height, windowCenter);
  ctx.setLineDash([]);
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  line(ctx, third, 10, third, size.height - 10);
  line(ctx, third * 2, 10, third * 2, size.height - 10);
}
