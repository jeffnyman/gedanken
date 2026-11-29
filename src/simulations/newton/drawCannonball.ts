import { EARTH_RADIUS, MOUNTAIN_HEIGHT, type Shot, type Vector } from "../../physics/newton/cannonball";
import { colors } from "../../theme/tokens";
import { dot, label, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

export interface TracedShot {
  shot: Shot;
  readonly launchSpeed: number;
  readonly trail: Vector[];
  /** Whether this shot's outcome has been reported to React. */
  reported: boolean;
}

export const MAX_TRAIL_POINTS = 1500;

export function drawCannonball(ctx: CanvasRenderingContext2D, size: CanvasSize, shots: readonly TracedShot[]): void {
  const scale = Math.min(size.width, size.height - 40) * 0.32;
  const cx = size.width / 2;
  const cy = (size.height - 40) / 2 + scale * 0.12;
  const toPx = (v: Vector) => ({ x: cx + v.x * scale, y: cy - v.y * scale });

  // Earth: the stationary, Earth-bound frame.
  ctx.setLineDash([]);
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(cx, cy, EARTH_RADIUS * scale, 0, Math.PI * 2);
  ctx.fill();
  strokeWith(ctx, colors.stationary, 2);
  ctx.stroke();

  // Newton's (exaggerated) mountain.
  const peak = toPx({ x: 0, y: EARTH_RADIUS + MOUNTAIN_HEIGHT });
  const baseLeft = toPx({ x: -0.14, y: Math.sqrt(EARTH_RADIUS ** 2 - 0.14 ** 2) });
  const baseRight = toPx({ x: 0.14, y: Math.sqrt(EARTH_RADIUS ** 2 - 0.14 ** 2) });
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.moveTo(baseLeft.x, baseLeft.y);
  ctx.lineTo(peak.x, peak.y);
  ctx.lineTo(baseRight.x, baseRight.y);
  ctx.closePath();
  ctx.fill();
  strokeWith(ctx, colors.stationary, 1.5);
  ctx.stroke();

  // Paths: the cannonball becomes a moving, celestial body (amber, dotted).
  shots.forEach((traced, index) => {
    const latest = index === shots.length - 1;
    ctx.globalAlpha = latest ? 1 : 0.3;
    strokeWith(ctx, colors.moving, 2);
    ctx.beginPath();
    traced.trail.forEach((point, i) => {
      const p = toPx(point);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    if (traced.shot.status !== "escaped") {
      const ball = toPx(traced.shot.body.position);
      dot(ctx, ball.x, ball.y, latest ? 5 : 3, colors.moving.hex);
    }
    ctx.globalAlpha = 1;
  });

  // Gravity arrow on the ball in flight: always toward Earth's center.
  const current = shots.at(-1);
  if (current && current.shot.status === "flying") {
    const ball = toPx(current.shot.body.position);
    const dx = cx - ball.x;
    const dy = cy - ball.y;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const tipX = ball.x + ux * 36;
    const tipY = ball.y + uy * 36;
    ctx.setLineDash([]);
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ball.x + ux * 8, ball.y + uy * 8);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - ux * 8 - uy * 4, tipY - uy * 8 + ux * 4);
    ctx.lineTo(tipX - ux * 8 + uy * 4, tipY - uy * 8 - ux * 4);
    ctx.closePath();
    ctx.fill();
    label(ctx, "gravity", tipX + ux * 30, tipY + uy * 14, undefined, "center");
  }

  // Legend.
  const y = size.height - 14;
  label(ctx, "Earth's surface (solid)", 16, y, colors.stationary);
  label(ctx, "Cannonball path (dotted)", 200, y, colors.moving);
  label(ctx, "→ gravity always pulls toward Earth's center", 400, y, undefined);
}
