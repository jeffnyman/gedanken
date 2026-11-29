import { brightness, chunkRatio, modeShare, peakFrequency } from "../../physics/planck/blackbody";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import { drawAxes, drawCurve, plotView } from "../shared/plot";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Frequencies shown, in trillions of waves per second (THz). */
export const MAX_THZ = 2000;
const VISIBLE_THZ: readonly [number, number] = [400, 790];

export interface BlackbodyScene {
  readonly kelvin: number;
  readonly quantized: boolean;
  readonly probeThz: number;
}

export function drawBlackbody(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: BlackbodyScene): void {
  const split = Math.round(size.height * 0.58);
  const hz = (thz: number) => thz * 1e12;
  const peak = brightness(peakFrequency(scene.kelvin), scene.kelvin, true);

  // Graph A: brightness against frequency.
  const glow = plotView(size, { min: 0, max: MAX_THZ }, { min: 0, max: peak * 1.3 }, { top: 0, height: split });
  drawAxes(ctx, glow, "frequency (trillion waves per second)", "brightness");

  // Visible band.
  const v0 = glow.toPx(VISIBLE_THZ[0], 0);
  const v1 = glow.toPx(VISIBLE_THZ[1], 0);
  const gradient = ctx.createLinearGradient(v0.px, 0, v1.px, 0);
  ["#dc2626", "#f97316", "#eab308", "#16a34a", "#2563eb", "#7c3aed"].forEach((c, i, all) =>
    gradient.addColorStop(i / (all.length - 1), c),
  );
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = gradient;
  ctx.fillRect(v0.px, glow.top, v1.px - v0.px, glow.height);
  ctx.globalAlpha = 1;
  label(ctx, "visible", (v0.px + v1.px) / 2, glow.top + glow.height - 10, undefined, "center");
  label(ctx, "ultraviolet →", v1.px + 8, glow.top + glow.height - 10, undefined);

  ctx.save();
  ctx.beginPath();
  ctx.rect(glow.left, glow.top, glow.width, glow.height);
  ctx.clip();

  // Measured glow (what experiments show): white dots.
  for (let thz = 20; thz <= MAX_THZ; thz += 40) {
    const p = glow.toPx(thz, brightness(hz(thz), scene.kelvin, true));
    dot(ctx, p.px, p.py, 2.5, "#f8fafc");
  }

  // Classical prediction: rose, dashed, climbing forever.
  strokeWith(ctx, colors.failure, 2.5);
  drawCurve(ctx, glow, (thz) => brightness(hz(thz), scene.kelvin, false), 300);

  if (scene.quantized) {
    strokeWith(ctx, colors.light, 2.5);
    ctx.setLineDash([]);
    drawCurve(ctx, glow, (thz) => brightness(hz(thz), scene.kelvin, true), 300);
  }

  const probe = glow.toPx(scene.probeThz, 0);
  strokeWith(ctx, colors.moving, 1.5);
  line(ctx, probe.px, glow.top, probe.px, glow.top + glow.height);
  ctx.restore();

  label(ctx, "Measured glow (white dots)", glow.left + 10, glow.top + 14, undefined);
  label(ctx, "Classical prediction: climbs forever (dashed)", glow.left + 10, glow.top + 34, colors.failure);
  if (scene.quantized) label(ctx, "Energy in chunks (solid)", glow.left + 10, glow.top + 54, colors.light);
  label(ctx, "glow = (number of waves that fit, rising steeply) × (energy per wave, below)", glow.left + glow.width - 10, glow.top + 14, undefined, "right");

  // Graph B: average energy per wave, as a share of the classical fair share.
  const share = plotView(size, { min: 0, max: MAX_THZ }, { min: 0, max: 1.2 }, { top: split, height: size.height - split });
  drawAxes(ctx, share, "frequency (trillion waves per second)", "energy per wave");
  ctx.save();
  ctx.beginPath();
  ctx.rect(share.left, share.top, share.width, share.height);
  ctx.clip();
  strokeWith(ctx, colors.failure, 2.5);
  drawCurve(ctx, share, () => 1, 2);
  if (scene.quantized) {
    strokeWith(ctx, colors.light, 2.5);
    ctx.setLineDash([]);
    drawCurve(ctx, share, (thz) => modeShare(chunkRatio(hz(thz), scene.kelvin)), 300);
  }
  const probeShare = scene.quantized ? modeShare(chunkRatio(hz(scene.probeThz), scene.kelvin)) : 1;
  const sp = share.toPx(scene.probeThz, probeShare);
  strokeWith(ctx, colors.moving, 1.5);
  line(ctx, sp.px, share.top, sp.px, share.top + share.height);
  dot(ctx, sp.px, sp.py, 6, colors.moving.hex);
  ctx.restore();
  label(ctx, "Classical: every wave gets its full fair share (dashed)", share.left + 10, share.top + 14, colors.failure);
  if (scene.quantized) {
    label(ctx, "Chunks: costly high-frequency waves sit nearly empty (solid)", share.left + 10, share.top + 34, colors.light);
  }
  label(ctx, "probe", sp.px + 8, share.top + share.height - 10, colors.moving);
}
