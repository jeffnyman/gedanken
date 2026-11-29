import type { LightClockTriangle } from "../../math-forge/lorentz-geometry/triangle";
import { colors } from "../../theme/tokens";
import type { CanvasSize } from "../shared/useCanvasLoop";
import { dot, label, line, strokeWith } from "../shared/draw";

/** Base length (in clock heights) that fits the canvas before the view zooms out. */
export const DRAG_RANGE = 4;

export interface TriangleLayout {
  readonly originX: number;
  readonly originY: number;
  /** Pixels per clock height. */
  readonly scale: number;
}

export function triangleLayout(size: CanvasSize, base: number): TriangleLayout {
  const originX = 60;
  const originY = size.height - 56;
  const fitHeight = size.height - 120;
  const fitWidth = (size.width - originX - 180) / Math.max(DRAG_RANGE, base);
  return { originX, originY, scale: Math.max(10, Math.min(fitHeight, fitWidth)) };
}

/**
 * Draw the triangle. `progress` (0 to 1) animates light along the long side
 * while the clock slides along the base, tracing the shape.
 */
export function drawLorentzTriangle(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  triangle: LightClockTriangle,
  progress: number,
): TriangleLayout {
  const layout = triangleLayout(size, triangle.base);
  const { originX: ax, originY: ay, scale } = layout;
  const bx = ax + triangle.base * scale;
  const cy = ay - triangle.tall * scale;

  // Base: how far the ship moves (moving frame, dotted).
  strokeWith(ctx, colors.moving, 3);
  line(ctx, ax, ay, bx, ay);
  label(ctx, `Ship moves: ${triangle.base.toFixed(2)}`, (ax + bx) / 2, ay + 22, colors.moving, "center");

  // Tall side: the clock's height, which is all the rider sees light cover.
  ctx.setLineDash([]);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  line(ctx, bx, ay, bx, cy);
  label(ctx, `Clock height: ${triangle.tall.toFixed(2)}`, bx + 12, (ay + cy) / 2, undefined);

  // Long side: light's actual path (light, solid).
  strokeWith(ctx, colors.light, 3);
  line(ctx, ax, ay, bx, cy);
  const midX = (ax + bx) / 2;
  const midY = (ay + cy) / 2;
  label(ctx, `Light's path: ${triangle.long.toFixed(2)}`, midX - 12, midY - 14, colors.light, "right");

  // Right-angle marker.
  ctx.setLineDash([]);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;
  if (triangle.base * scale > 14) ctx.strokeRect(bx - 12, ay - 12, 12, 12);

  // Moving clock and light pulse tracing the shape.
  const p = Math.min(Math.max(progress, 0), 1);
  const clockX = ax + (bx - ax) * p;
  strokeWith(ctx, colors.moving, 2);
  line(ctx, clockX - 14, ay, clockX + 14, ay);
  line(ctx, clockX - 14, cy, clockX + 14, cy);
  dot(ctx, ax + (bx - ax) * p, ay + (cy - ay) * p, 5, colors.light.hex);

  // Drag handle at the top corner.
  ctx.setLineDash([]);
  ctx.strokeStyle = colors.moving.hex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx, cy, 10, 0, Math.PI * 2);
  ctx.stroke();
  label(ctx, "drag ↔", bx, cy - 22, undefined, "center");

  return layout;
}
