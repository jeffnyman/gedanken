import { T_MAX, fallen, instantSpeed, type SecantSnapshot } from "../../math-forge/derivatives/secant";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import { drawAxes, drawCurve, plotView, type Range } from "../shared/plot";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Time window: the whole fall, or zoomed in around the two points so they stay apart on screen. */
export function secantWindow(snapshot: SecantSnapshot, autoZoom: boolean): Range {
  if (!autoZoom) return { min: 0, max: T_MAX };
  const half = Math.min(Math.max(snapshot.gap * 2.5, 0.004), T_MAX / 2);
  const center = snapshot.moment + snapshot.gap / 2;
  return { min: center - half, max: center + half };
}

export function zoomFactor(window: Range): number {
  return T_MAX / (window.max - window.min);
}

export function drawSecant(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  snapshot: SecantSnapshot,
  autoZoom: boolean,
  matched: boolean,
): void {
  const x = secantWindow(snapshot, autoZoom);
  const ys = [fallen(Math.max(x.min, 0)), fallen(x.max)];
  const pad = (ys[1]! - ys[0]!) * 0.15 || 1;
  const y = { min: Math.max(0, ys[0]! - pad), max: ys[1]! + pad };
  const view = plotView(size, x, y);
  drawAxes(ctx, view, "time since the apple was let go (seconds)", "distance fallen (meters)");

  ctx.save();
  ctx.beginPath();
  ctx.rect(view.left, view.top, view.width, view.height);
  ctx.clip();

  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  drawCurve(ctx, view, (t) => fallen(Math.max(t, 0)));

  const t0 = snapshot.moment;
  const p = view.toPx(t0, fallen(t0));
  const extend = (slope: number) => {
    const a = view.toPx(x.min, fallen(t0) + slope * (x.min - t0));
    const b = view.toPx(x.max, fallen(t0) + slope * (x.max - t0));
    line(ctx, a.px, a.py, b.px, b.py);
  };

  if (snapshot.secantSlope !== undefined) {
    strokeWith(ctx, colors.stationary, 2);
    extend(snapshot.secantSlope);
    const t1 = t0 + snapshot.gap;
    const q = view.toPx(t1, fallen(t1));
    dot(ctx, q.px, q.py, 6, colors.stationary.hex);
  }

  // Drawn on top: once matched, the dotted tangent shows over the nearly identical secant.
  if (matched) {
    strokeWith(ctx, colors.moving, 3);
    extend(instantSpeed(t0));
  }
  dot(ctx, p.px, p.py, 6, colors.stationary.hex);
  ctx.restore();

  // Direct labels.
  const zoom = zoomFactor(x);
  label(ctx, `zoom ${zoom < 10 ? zoom.toFixed(1) : Math.round(zoom).toLocaleString("en-US")}×`, view.left + view.width - 8, view.top + 14, undefined, "right");
  label(ctx, "Secant: average speed across the gap (solid)", view.left + 10, view.top + 14, colors.stationary);
  if (matched) label(ctx, "Tangent: speed at one instant (dotted)", view.left + 10, view.top + 34, colors.moving);
  if (snapshot.secantSlope === undefined) {
    // The 0 ÷ 0 wall: rose, dashed, with a warning glyph.
    const w = Math.min(380, view.width - 40);
    const bx = view.left + (view.width - w) / 2;
    const by = view.top + 52;
    strokeWith(ctx, colors.failure, 2);
    ctx.fillStyle = "rgba(5, 7, 13, 0.85)";
    ctx.fillRect(bx, by, w, 52);
    ctx.strokeRect(bx, by, w, 52);
    label(ctx, "No gap: 0 meters ÷ 0 seconds has no answer", bx + w / 2, by + 26, colors.failure, "center");
  }
}
