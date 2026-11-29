import { boltzmannWeight, chunkedAverage, smoothAverage } from "../../math-forge/discrete-sums/boltzmann";
import { colors } from "../../theme/tokens";
import { dot, label, line } from "../shared/draw";
import { drawAxes, drawCurve, plotView } from "../shared/plot";
import type { CanvasSize } from "../shared/useCanvasLoop";

const MAX_ENERGY = 8;

export function drawDiscreteSums(ctx: CanvasRenderingContext2D, size: CanvasSize, chunk: number): void {
  const view = plotView(size, { min: 0, max: MAX_ENERGY }, { min: 0, max: 1.15 });
  drawAxes(ctx, view, "energy held by one wave (in typical energies; 1 = what the temperature supplies)", "how likely");

  // Allowed energies when energy comes in chunks: bars at 0, ε, 2ε, …
  const barWidth = Math.max(2, Math.min(chunk * 0.6, 0.3) * (view.width / MAX_ENERGY));
  ctx.save();
  ctx.beginPath();
  ctx.rect(view.left, view.top, view.width, view.height);
  ctx.clip();
  for (let n = 0; n * chunk <= MAX_ENERGY; n++) {
    const e = n * chunk;
    const top = view.toPx(e, boltzmannWeight(e));
    const base = view.toPx(e, 0);
    ctx.fillStyle = "rgba(52, 211, 153, 0.75)";
    ctx.fillRect(top.px - barWidth / 2, top.py, barWidth, base.py - top.py);
  }
  ctx.restore();

  // Smooth case: any energy allowed, weighted by Boltzmann's rule.
  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  drawCurve(ctx, view, boltzmannWeight, 300);

  // Averages.
  const smooth = view.toPx(smoothAverage(), 0);
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(smooth.px, view.top + 30);
  ctx.lineTo(smooth.px - 7, view.top + 18);
  ctx.lineTo(smooth.px + 7, view.top + 18);
  ctx.closePath();
  ctx.fill();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  line(ctx, smooth.px, view.top + 30, smooth.px, smooth.py);
  label(ctx, "smooth average: 1", smooth.px + 10, view.top + 22, undefined);

  const average = chunkedAverage(chunk);
  const chunked = view.toPx(average, 0);
  dot(ctx, chunked.px, chunked.py - 10, 7, colors.light.hex);
  label(ctx, `chunked average: ${average.toFixed(2)}`, chunked.px + 10, chunked.py - 26, colors.light);

  const right = view.left + view.width - 10;
  label(ctx, "Any energy allowed: each extra unit is 2.7× less likely (white curve)", right, view.top + 14, undefined, "right");
  label(ctx, "Energy only in whole chunks (bars)", right, view.top + 34, colors.light, "right");
}
