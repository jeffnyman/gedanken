import { elongationAt, greatestElongation } from "../../math-forge/circle-geometry/elongation";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

export interface ElongationLayout {
  readonly sunX: number;
  readonly sunY: number;
  readonly scale: number;
}

export function elongationLayout(size: CanvasSize): ElongationLayout {
  const scale = Math.min(size.width * 0.38, size.height * 0.42);
  return { sunX: size.width / 2 - scale * 0.35, sunY: size.height / 2 - 6, scale };
}

export function drawElongation(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  name: string,
  radius: number,
  angleDeg: number,
  atGreatest: boolean,
): void {
  const { sunX, sunY, scale } = elongationLayout(size);
  const theta = (angleDeg * Math.PI) / 180;
  const earth = { x: sunX + scale, y: sunY };
  const planet = { x: sunX + radius * scale * Math.cos(theta), y: sunY - radius * scale * Math.sin(theta) };

  // Orbits.
  strokeWith(ctx, colors.stationary, 1);
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(sunX, sunY, scale, -0.5, 0.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
  strokeWith(ctx, colors.moving, 1.5);
  ctx.beginPath();
  ctx.arc(sunX, sunY, radius * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Earth to Sun, and Earth to the planet (the line of sight).
  ctx.setLineDash([]);
  ctx.strokeStyle = "#a8a29e";
  ctx.lineWidth = 1.5;
  line(ctx, earth.x, earth.y, sunX, sunY);
  strokeWith(ctx, colors.light, 2);
  line(ctx, earth.x, earth.y, planet.x, planet.y);

  // The measured angle at Earth.
  const elong = elongationAt(radius, angleDeg);
  const sightAngle = Math.atan2(-(planet.y - earth.y), planet.x - earth.x);
  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const r = 46;
  const start = Math.PI;
  const end = sightAngle < 0 ? sightAngle + 2 * Math.PI : sightAngle;
  ctx.arc(earth.x, earth.y, r, -start, -end, end > start);
  ctx.stroke();
  label(ctx, `${elong.toFixed(1)}°`, earth.x - r - 30, earth.y + (sightAngle > 0 ? -16 : 16), undefined, "center");

  if (atGreatest) {
    // The right triangle: Sun to planet meets the sight line at 90°.
    strokeWith(ctx, colors.moving, 3);
    line(ctx, sunX, sunY, planet.x, planet.y);
    const ux = (sunX - planet.x) / (radius * scale);
    const uy = (sunY - planet.y) / (radius * scale);
    const ex = (earth.x - planet.x) / Math.hypot(earth.x - planet.x, earth.y - planet.y);
    const ey = (earth.y - planet.y) / Math.hypot(earth.x - planet.x, earth.y - planet.y);
    const s = 12;
    ctx.setLineDash([]);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(planet.x + ux * s, planet.y + uy * s);
    ctx.lineTo(planet.x + ux * s + ex * s, planet.y + uy * s + ey * s);
    ctx.lineTo(planet.x + ex * s, planet.y + ey * s);
    ctx.stroke();
    label(ctx, `${name}–Sun: ${radius.toFixed(2)}`, (sunX + planet.x) / 2 - 8, (sunY + planet.y) / 2, colors.moving, "right");
    label(ctx, "Earth–Sun: 1.00", (sunX + earth.x) / 2, sunY + 18, undefined, "center");
  }

  dot(ctx, sunX, sunY, 10, "#fde68a");
  label(ctx, "Sun", sunX, sunY + 22, undefined, "center");
  dot(ctx, earth.x, earth.y, 6, colors.stationary.hex);
  label(ctx, "Earth", earth.x + 10, earth.y - 12, colors.stationary);
  dot(ctx, planet.x, planet.y, 7, colors.moving.hex);
  ctx.strokeStyle = colors.moving.hex;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, 12, 0, Math.PI * 2);
  ctx.stroke();
  label(ctx, `${name} (drag)`, planet.x, planet.y - 22, colors.moving, "center");

  label(ctx, "Line of sight from Earth (solid)", 12, 14, colors.light);
  label(ctx, `Greatest possible: ${atGreatest ? greatestElongation(radius).toFixed(1) + "°" : "?"}`, 12, 34, undefined);
}
