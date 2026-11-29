import {
  TICK_DURATION,
  classicalPulseSpeed,
  lorentzFactor,
  pulseHeight,
  tickCount,
  type LightClockState,
} from "../../physics/einstein/light-clock";
import { colors } from "../../theme/tokens";
import type { CanvasSize } from "../shared/useCanvasLoop";
import { dot, label, line, strokeWith } from "../shared/draw";
import { ticks } from "./labels";

const MIRROR_HALF_WIDTH = 20;
const TRAIL_POINTS = 48;

interface ClockGeometry {
  readonly x: number;
  readonly bottom: number;
  readonly height: number;
}

function drawClock(ctx: CanvasRenderingContext2D, clock: ClockGeometry, token: typeof colors.stationary): void {
  strokeWith(ctx, token, 3);
  const top = clock.bottom - clock.height;
  line(ctx, clock.x - MIRROR_HALF_WIDTH, top, clock.x + MIRROR_HALF_WIDTH, top);
  line(ctx, clock.x - MIRROR_HALF_WIDTH, clock.bottom, clock.x + MIRROR_HALF_WIDTH, clock.bottom);
  strokeWith(ctx, token, 1);
  line(ctx, clock.x - MIRROR_HALF_WIDTH, top, clock.x - MIRROR_HALF_WIDTH, clock.bottom);
  line(ctx, clock.x + MIRROR_HALF_WIDTH, top, clock.x + MIRROR_HALF_WIDTH, clock.bottom);
}

/** Trail of a pulse riding the moving clock, computed analytically from its clock time. */
function drawTrail(
  ctx: CanvasRenderingContext2D,
  clock: ClockGeometry,
  speed: number,
  clockTimeAt: (labTimeBack: number) => number,
): void {
  ctx.beginPath();
  for (let k = 0; k <= TRAIL_POINTS; k++) {
    const back = (k / TRAIL_POINTS) * TICK_DURATION;
    const x = clock.x - speed * back * clock.height;
    const y = clock.bottom - pulseHeight(clockTimeAt(back)) * clock.height;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** Draw the resting clock (top lane) and the ship's clock (bottom lane). */
export function drawLightClocks(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  state: LightClockState,
  speed: number,
  showClassical: boolean,
): void {
  const margin = 28;
  const laneHeight = (size.height - 40) / 2;
  const clockHeight = Math.max(40, Math.min(laneHeight - 56, 150));
  const gamma = lorentzFactor(speed);

  // Lane 1: clock at rest.
  const rest: ClockGeometry = { x: margin + 60, bottom: laneHeight - 12, height: clockHeight };
  label(ctx, `Clock at rest: ${ticks(tickCount(state.labTime))}`, margin, 18, colors.stationary);
  drawClock(ctx, rest, colors.stationary);
  dot(ctx, rest.x, rest.bottom - pulseHeight(state.labTime) * rest.height, 5, colors.light.hex);

  // Lane 2: clock on the moving ship, wrapping across the canvas.
  const laneTop = laneHeight + 8;
  const span = Math.max(1, size.width - 2 * margin - 2 * MIRROR_HALF_WIDTH);
  const offset = (((state.shipPosition * clockHeight) % span) + span) % span;
  const ship: ClockGeometry = {
    x: margin + MIRROR_HALF_WIDTH + offset,
    bottom: laneTop + 30 + clockHeight,
    height: clockHeight,
  };
  label(ctx, `Clock on the ship: ${ticks(tickCount(state.shipTime))}`, margin, laneTop + 10, colors.moving);

  ctx.save();
  ctx.beginPath();
  ctx.rect(margin, laneTop + 20, size.width - 2 * margin, clockHeight + 20);
  ctx.clip();

  if (showClassical && speed > 0.005) {
    strokeWith(ctx, colors.failure, 2);
    drawTrail(ctx, ship, speed, (back) => state.labTime - back);
    const ghostY = ship.bottom - pulseHeight(state.labTime) * ship.height;
    ctx.font = "15px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colors.failure.hex;
    ctx.fillText(colors.failure.glyph, ship.x + 14, ghostY);
  }

  strokeWith(ctx, colors.light, 2);
  ctx.globalAlpha = 0.7;
  drawTrail(ctx, ship, speed, (back) => state.shipTime - back / gamma);
  ctx.globalAlpha = 1;
  drawClock(ctx, ship, colors.moving);
  dot(ctx, ship.x, ship.bottom - pulseHeight(state.shipTime) * ship.height, 5, colors.light.hex);
  ctx.restore();

  // Legend: every role named directly, with its glyph and line style.
  const legendY = size.height - 12;
  label(ctx, "Light pulse (solid trail)", margin, legendY, colors.light);
  if (showClassical && speed > 0.005) {
    label(
      ctx,
      `Classical prediction (dashed): light would need ${classicalPulseSpeed(speed).toFixed(2)}x light speed`,
      margin + 200,
      legendY,
      colors.failure,
    );
  }
}
