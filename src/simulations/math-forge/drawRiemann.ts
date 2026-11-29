import { DURATION, type Slice, type SpeedCurve } from "../../math-forge/integrals/riemann";
import { colors } from "../../theme/tokens";
import { label } from "../shared/draw";
import { drawAxes, drawCurve, plotView } from "../shared/plot";
import type { CanvasSize } from "../shared/useCanvasLoop";

/**
 * Draw the speed curve and the slices. `progress` (0 to 1) sweeps left to
 * right so the area visibly accumulates.
 */
export function drawRiemann(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  curve: SpeedCurve,
  slices: readonly Slice[],
  progress: number,
): void {
  const peak = curve.speed(DURATION);
  const view = plotView(size, { min: 0, max: DURATION }, { min: 0, max: peak * 1.15 });
  drawAxes(ctx, view, "time (seconds)", "speed (meters per second)");

  const shown = Math.ceil(Math.min(Math.max(progress, 0), 1) * slices.length);
  let total = 0;
  ctx.setLineDash([...colors.light.dash]);
  for (let i = 0; i < shown; i++) {
    const s = slices[i]!;
    total += s.width * s.height;
    const a = view.toPx(s.start, s.height);
    const b = view.toPx(s.start + s.width, 0);
    ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
    ctx.fillRect(a.px, a.py, b.px - a.px, b.py - a.py);
    if (slices.length <= 60) {
      ctx.strokeStyle = colors.light.hex;
      ctx.lineWidth = 1;
      ctx.strokeRect(a.px, a.py, b.px - a.px, b.py - a.py);
    }
  }

  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  drawCurve(ctx, view, curve.speed);

  label(ctx, `Slices so far add up to ${total.toFixed(2)} m`, view.left + 10, view.top + 14, colors.light);
  label(ctx, "Speed curve (white line)", view.left + 10, view.top + 34, undefined);
}
