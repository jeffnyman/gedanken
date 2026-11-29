import { WAVE_SPEED, fieldLine, type Motion } from "../../physics/maxwell/field";
import { colors } from "../../theme/tokens";
import { dot, label, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

export const FIELD_LINES = 20;
/** Detector distance from the charge, in squares (straight up, where ripples are strongest). */
export const DETECTOR_DISTANCE = 3;

export interface FieldScene {
  readonly motion: Motion;
  readonly now: number;
  readonly chargeX: number;
  /** Time of the latest jolt, for drawing the spreading news front. */
  readonly joltTime: number | undefined;
  readonly detectorLit: boolean;
}

export function fieldLayout(size: CanvasSize): { cx: number; cy: number; unit: number; maxRadius: number } {
  const unit = Math.min(size.width, size.height) / 8.4;
  return { cx: size.width / 2, cy: size.height / 2 + unit * 0.9, unit, maxRadius: Math.hypot(size.width, size.height) / unit };
}

export function drawField(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: FieldScene): void {
  const { cx, cy, unit, maxRadius } = fieldLayout(size);
  const toPx = (x: number, y: number) => ({ x: cx + x * unit, y: cy - y * unit });

  // Grid: one square is the distance the news travels in one second.
  ctx.setLineDash([]);
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  for (let gx = Math.floor(-cx / unit); gx <= (size.width - cx) / unit; gx++) {
    const x = cx + gx * unit;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size.height);
    ctx.stroke();
  }
  for (let gy = Math.floor(-(size.height - cy) / unit); gy <= cy / unit; gy++) {
    const y = cy - gy * unit;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size.width, y);
    ctx.stroke();
  }

  // Faraday's lines of force.
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < FIELD_LINES; i++) {
    const angle = (2 * Math.PI * (i + 0.5)) / FIELD_LINES;
    const points = fieldLine(scene.motion, scene.now, angle, maxRadius, 220);
    ctx.beginPath();
    points.forEach((p, k) => {
      const q = toPx(p.x, p.y);
      if (k === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    });
    ctx.stroke();
  }

  // The spreading news front after a jolt.
  if (scene.joltTime !== undefined) {
    const radius = (scene.now - scene.joltTime) * WAVE_SPEED;
    if (radius > 0 && radius < maxRadius) {
      strokeWith(ctx, colors.light, 2);
      ctx.beginPath();
      ctx.arc(cx, cy, radius * unit, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The detector, fixed in place.
  const detector = toPx(0, DETECTOR_DISTANCE);
  ctx.setLineDash([]);
  ctx.fillStyle = scene.detectorLit ? colors.light.hex : "#0b1020";
  ctx.strokeStyle = colors.stationary.hex;
  ctx.lineWidth = 2;
  ctx.fillRect(detector.x - 9, detector.y - 9, 18, 18);
  ctx.strokeRect(detector.x - 9, detector.y - 9, 18, 18);
  label(ctx, scene.detectorLit ? "Detector: the news arrived" : "Detector", detector.x + 16, detector.y, colors.stationary);

  // The charge.
  const charge = toPx(scene.chargeX, 0);
  dot(ctx, charge.x, charge.y, 9, colors.moving.hex);
  ctx.fillStyle = "#05070d";
  ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+", charge.x, charge.y + 1);

  label(ctx, "Charge (moves side to side)", 12, 14, colors.moving);
  label(ctx, "Lines of force (white)", 12, 34, undefined);
  label(ctx, "News front after a jolt (solid circle)", 12, 54, colors.light);
  label(ctx, "1 square = distance the news travels in 1 second (light, slowed way down)", 12, size.height - 14, undefined);
}
