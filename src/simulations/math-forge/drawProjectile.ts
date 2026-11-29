import {
  LAUNCH_HEIGHT,
  MAX_SIDEWAYS_SPEED,
  TARGET_DISTANCE,
  fallRatios,
  flightTime,
  landingDistance,
  positionAt,
  tickPositions,
  velocityAt,
} from "../../math-forge/vectors/projectile";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import { drawAxes, plotView } from "../shared/plot";
import type { CanvasSize } from "../shared/useCanvasLoop";

function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 2) return;
  line(ctx, x1, y1, x2, y2);
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * 9 - uy * 4, y2 - uy * 9 + ux * 4);
  ctx.lineTo(x2 - ux * 9 + uy * 4, y2 - uy * 9 - ux * 4);
  ctx.closePath();
  ctx.fill();
}

export function drawProjectile(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  sidewaysSpeed: number,
  flightClock: number,
  showSteps: boolean,
): void {
  const xMax = Math.max(MAX_SIDEWAYS_SPEED * flightTime() * 0.75, TARGET_DISTANCE * 1.3);
  const view = plotView(size, { min: 0, max: xMax }, { min: 0, max: LAUNCH_HEIGHT * 1.1 });
  drawAxes(ctx, view, "distance across the ground (meters)", "height (meters)");

  // Target on the ground.
  const target = view.toPx(TARGET_DISTANCE, 0);
  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(target.px, target.py, 9, Math.PI, 0);
  ctx.stroke();
  label(ctx, `target (${TARGET_DISTANCE} m)`, target.px, target.py - 20, undefined, "center");

  // Equal-time dots and the parabola through them.
  const ticks = tickPositions(sidewaysSpeed);
  strokeWith(ctx, colors.light, 2);
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const p = positionAt(sidewaysSpeed, (flightTime() * i) / 120);
    const q = view.toPx(p.x, p.y);
    if (i === 0) ctx.moveTo(q.px, q.py);
    else ctx.lineTo(q.px, q.py);
  }
  ctx.stroke();
  ticks.slice(0, -1).forEach((p) => {
    const q = view.toPx(p.x, p.y);
    dot(ctx, q.px, q.py, 3.5, colors.light.hex);
  });

  if (showSteps) {
    // Equal sideways steps (amber) and falls growing 1, 3, 5, 7 (labels).
    const ratios = fallRatios(ticks.length - 2);
    ratios.forEach((ratio, k) => {
      const a = ticks[k]!;
      const b = ticks[k + 1]!;
      const pa = view.toPx(a.x, a.y);
      const pb = view.toPx(b.x, b.y);
      strokeWith(ctx, colors.moving, 1.5);
      line(ctx, pa.px, pa.py, pb.px, pa.py);
      ctx.setLineDash([]);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      line(ctx, pb.px, pa.py, pb.px, pb.py);
      if (k < 7) label(ctx, `${Math.round(ratio)}`, pb.px + 6, (pa.py + pb.py) / 2, undefined);
    });
  }

  // The stone in flight, with its two velocity arrows.
  const t = Math.min(flightClock, flightTime());
  const p = positionAt(sidewaysSpeed, t);
  const v = velocityAt(sidewaysSpeed, t);
  const q = view.toPx(p.x, p.y);
  const arrowScale = 4;
  ctx.fillStyle = colors.moving.hex;
  strokeWith(ctx, colors.moving, 2);
  arrow(ctx, q.px, q.py, q.px + v.x * arrowScale, q.py);
  ctx.fillStyle = "#e2e8f0";
  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  arrow(ctx, q.px, q.py, q.px, q.py - v.y * arrowScale);
  dot(ctx, q.px, q.py, 6, "#f8fafc");

  const landing = view.toPx(landingDistance(sidewaysSpeed), 0);
  dot(ctx, landing.px, landing.py, 4, colors.light.hex);

  const right = view.left + view.width - 10;
  label(ctx, "Path through equal-time dots (solid)", right, view.top + 14, colors.light, "right");
  label(ctx, "Sideways speed: never changes (dotted)", right, view.top + 34, colors.moving, "right");
  label(ctx, "↓ Falling speed: grows every moment", right, view.top + 54, undefined, "right");
}
