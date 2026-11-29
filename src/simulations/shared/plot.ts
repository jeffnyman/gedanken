import type { CanvasSize } from "./useCanvasLoop";

export interface Range {
  readonly min: number;
  readonly max: number;
}

export interface PlotView {
  readonly x: Range;
  readonly y: Range;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  toPx(x: number, y: number): { readonly px: number; readonly py: number };
  fromPx(px: number): number;
}

/**
 * A graph area inside the canvas with room for axis labels. Pass `region`
 * to stack several graphs: each gets its own horizontal band of the canvas.
 */
export function plotView(
  size: CanvasSize,
  x: Range,
  y: Range,
  region?: { readonly top: number; readonly height: number },
): PlotView {
  const left = 64;
  const top = (region?.top ?? 0) + 24;
  const width = Math.max(10, size.width - left - 24);
  const height = Math.max(10, (region?.height ?? size.height) - 24 - 52);
  const sx = width / (x.max - x.min || 1);
  const sy = height / (y.max - y.min || 1);
  return {
    x,
    y,
    left,
    top,
    width,
    height,
    toPx: (vx, vy) => ({ px: left + (vx - x.min) * sx, py: top + height - (vy - y.min) * sy }),
    fromPx: (px) => x.min + (px - left) / sx,
  };
}

/** Round step for about `count` ticks across a range (1, 2, or 5 times a power of ten). */
export function niceStep(span: number, count = 5): number {
  if (!(span > 0) || !Number.isFinite(span)) return 1;
  const raw = span / count;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = raw / power;
  return (unit < 1.5 ? 1 : unit < 3.5 ? 2 : unit < 7.5 ? 5 : 10) * power;
}

function format(value: number, step: number): string {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return value.toFixed(Math.min(decimals, 4));
}

/** Axes with tick labels and plain-English titles including units. */
export function drawAxes(ctx: CanvasRenderingContext2D, view: PlotView, xTitle: string, yTitle: string): void {
  ctx.save();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#334155";
  ctx.fillStyle = "#94a3b8";
  ctx.lineWidth = 1;
  ctx.font = "12px ui-sans-serif, system-ui, sans-serif";

  const xs = niceStep(view.x.max - view.x.min);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let v = Math.ceil(view.x.min / xs) * xs; v <= view.x.max + xs * 1e-9; v += xs) {
    const { px } = view.toPx(v, view.y.min);
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(px, view.top);
    ctx.lineTo(px, view.top + view.height);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillText(format(v, xs), px, view.top + view.height + 6);
  }

  const ys = niceStep(view.y.max - view.y.min);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let v = Math.ceil(view.y.min / ys) * ys; v <= view.y.max + ys * 1e-9; v += ys) {
    const { py } = view.toPx(view.x.min, v);
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(view.left, py);
    ctx.lineTo(view.left + view.width, py);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillText(format(v, ys), view.left - 8, py);
  }

  ctx.strokeStyle = "#64748b";
  ctx.strokeRect(view.left, view.top, view.width, view.height);

  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText(xTitle, view.left + view.width / 2, view.top + view.height + 40);
  ctx.save();
  ctx.translate(16, view.top + view.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textBaseline = "middle";
  ctx.fillText(yTitle, 0, 0);
  ctx.restore();
  ctx.restore();
}

/** Plot y = f(x) across the view. */
export function drawCurve(ctx: CanvasRenderingContext2D, view: PlotView, f: (x: number) => number, samples = 200): void {
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = view.x.min + ((view.x.max - view.x.min) * i) / samples;
    const { px, py } = view.toPx(x, f(x));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}
