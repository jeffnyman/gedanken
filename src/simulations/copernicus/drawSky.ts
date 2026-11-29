import {
  PLANETS,
  angleDifference,
  geocentric,
  heliocentric,
  isRetrograde,
  skyPosition,
  skyTrail,
  synodicPeriod,
  type OuterPlanetId,
} from "../../physics/copernicus/sky";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

export type View = "sun" | "earth";

/** Sky-band window half-width (degrees of longitude) and trail length (years), per planet. */
const SKY_SETTINGS: Readonly<Record<OuterPlanetId, { halfWidth: number; span: number }>> = {
  mars: { halfWidth: 45, span: 0.8 },
  jupiter: { halfWidth: 18, span: 1.1 },
  saturn: { halfWidth: 12, span: 1.2 },
};
/**
 * Fixed background stars (deterministic). Longitudes are real, so stars hold
 * still as the planet moves; heights are placed within the band itself
 * because the band's north-south scale is stretched to fit each planet.
 */
const STARS = Array.from({ length: 900 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  const c = Math.sin(i * 39.425) * 24634.634;
  const frac = (v: number) => v - Math.floor(v);
  return { longitude: frac(a) * 360, height: frac(b), size: 0.6 + frac(c) * 1.2 };
});

const SUN_COLOR = "#fde68a";

function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  dot(ctx, x, y, 9, SUN_COLOR);
  label(ctx, "Sun", x, y + 20, undefined, "center");
}

function drawOrbitView(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  planetId: OuterPlanetId,
  t: number,
): void {
  const planet = PLANETS[planetId];
  const cx = size.width / 2;
  const cy = size.height / 2 + 6;
  const scale = (Math.min(size.width, size.height) / 2 - 24) / (planet.radius * 1.08);
  const toPx = (p: { x: number; y: number }) => ({ x: cx + p.x * scale, y: cy - p.y * scale });

  strokeWith(ctx, colors.stationary, 1);
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(cx, cy, scale, 0, Math.PI * 2);
  ctx.stroke();
  strokeWith(ctx, colors.moving, 1);
  ctx.beginPath();
  ctx.arc(cx, cy, planet.radius * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const earth = toPx(heliocentric(PLANETS.earth, t));
  const body = toPx(heliocentric(planet, t));

  // Line of sight from Earth through the planet, out toward the distant stars.
  const dx = body.x - earth.x;
  const dy = body.y - earth.y;
  const length = Math.hypot(dx, dy) || 1;
  const reach = Math.hypot(size.width, size.height);
  strokeWith(ctx, colors.light, 1.5);
  line(ctx, earth.x, earth.y, earth.x + (dx / length) * reach, earth.y + (dy / length) * reach);

  drawSun(ctx, cx, cy);
  dot(ctx, earth.x, earth.y, 6, colors.stationary.hex);
  label(ctx, "Earth", earth.x + 10, earth.y - 10, colors.stationary);
  dot(ctx, body.x, body.y, 6, colors.moving.hex);
  label(ctx, planet.name, body.x + 10, body.y - 10, colors.moving);
  label(ctx, "Sun at the center (Copernicus)", 12, 14, undefined);
  label(ctx, "Line of sight to the stars (solid)", 12, 34, colors.light);
}

function drawEarthView(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  planetId: OuterPlanetId,
  t: number,
): void {
  const planet = PLANETS[planetId];
  const cx = size.width / 2;
  const cy = size.height / 2 + 6;
  const scale = (Math.min(size.width, size.height) / 2 - 24) / ((planet.radius + 1) * 1.04);
  const toPx = (p: { x: number; y: number }) => ({ x: cx + p.x * scale, y: cy - p.y * scale });

  // The same motion, measured from Earth: the planet's path forms loops.
  const span = synodicPeriod(planet) * 2;
  const steps = 360;
  for (let i = 0; i < steps; i++) {
    const t0 = t - span + (span * i) / steps;
    const t1 = t - span + (span * (i + 1)) / steps;
    const retro = isRetrograde(planet, (t0 + t1) / 2);
    strokeWith(ctx, retro ? colors.failure : colors.moving, retro ? 2 : 1.5);
    ctx.globalAlpha = 0.35 + (0.65 * i) / steps;
    const a = toPx(geocentric(planet, t0));
    const b = toPx(geocentric(planet, t1));
    line(ctx, a.x, a.y, b.x, b.y);
  }
  ctx.globalAlpha = 1;

  // The Sun's yearly circle around Earth.
  ctx.setLineDash([]);
  ctx.strokeStyle = "#a8a29e";
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(cx, cy, scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const e = heliocentric(PLANETS.earth, t);
  const sun = toPx({ x: -e.x, y: -e.y });
  drawSun(ctx, sun.x, sun.y);

  dot(ctx, cx, cy, 6, colors.stationary.hex);
  label(ctx, "Earth", cx + 10, cy - 10, colors.stationary);
  const body = toPx(geocentric(planet, t));
  dot(ctx, body.x, body.y, 6, colors.moving.hex);
  label(ctx, planet.name, body.x + 10, body.y - 10, colors.moving);
  label(ctx, "Earth at the center (Ptolemy's view)", 12, 14, undefined);
  label(ctx, "Backward stretches (dashed)", 12, 34, colors.failure);
}

function drawSkyBand(
  ctx: CanvasRenderingContext2D,
  top: number,
  width: number,
  height: number,
  planetId: OuterPlanetId,
  t: number,
): void {
  const planet = PLANETS[planetId];
  const { halfWidth, span } = SKY_SETTINGS[planetId];
  const center = skyPosition(planet, t).longitude;
  const left = 12;
  const bandWidth = width - 24;
  const bandTop = top + 22;
  const bandHeight = height - 34;

  // Fit the north-south scale to the recent path so even shallow loops show.
  const trail = skyTrail(planet, t, span, 300);
  const latitudes = trail.map((p) => p.latitude);
  const latMin = Math.min(...latitudes);
  const latMax = Math.max(...latitudes);
  const latCenter = (latMin + latMax) / 2;
  const latHalf = Math.max(((latMax - latMin) / 2) * 1.5, 0.25);
  const toPx = (longitude: number, latitude: number) => ({
    x: left + bandWidth / 2 + (angleDifference(center, longitude) / halfWidth) * (bandWidth / 2),
    y: bandTop + bandHeight / 2 - ((latitude - latCenter) / latHalf) * (bandHeight / 2),
  });

  ctx.setLineDash([]);
  ctx.fillStyle = "#05070d";
  ctx.fillRect(left, bandTop, bandWidth, bandHeight);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(left, bandTop, bandWidth, bandHeight);
  label(ctx, `${planet.name} against the stars, seen from Earth (eastward →, north-south stretched to show the path)`, left, top + 10, undefined);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, bandTop, bandWidth, bandHeight);
  ctx.clip();

  ctx.fillStyle = "#cbd5e1";
  for (const star of STARS) {
    if (Math.abs(angleDifference(center, star.longitude)) > halfWidth + 1) continue;
    const p = { x: toPx(star.longitude, 0).x, y: bandTop + star.height * bandHeight };
    ctx.globalAlpha = 0.25 + star.size * 0.3;
    ctx.fillRect(p.x, p.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1]!;
    const b = trail[i]!;
    const retro = a.retrograde || b.retrograde;
    strokeWith(ctx, retro ? colors.failure : colors.moving, 2);
    const pa = toPx(a.longitude, a.latitude);
    const pb = toPx(b.longitude, b.latitude);
    // Far from the window, longitudes wrap around the sky; never draw a segment across the band for that.
    if (Math.abs(pb.x - pa.x) > bandWidth / 2) continue;
    line(ctx, pa.x, pa.y, pb.x, pb.y);
  }
  const now = skyPosition(planet, t);
  const p = toPx(now.longitude, now.latitude);
  dot(ctx, p.x, p.y, 6, colors.moving.hex);
  if (isRetrograde(planet, t)) {
    label(ctx, "moving backward (westward)", p.x, p.y - 16, colors.failure, "center");
  }
  ctx.restore();
}

export function drawCopernicus(
  ctx: CanvasRenderingContext2D,
  size: CanvasSize,
  planetId: OuterPlanetId,
  view: View,
  t: number,
): void {
  const skyHeight = Math.min(150, size.height * 0.36);
  const orbitSize = { width: size.width, height: size.height - skyHeight };
  if (view === "sun") drawOrbitView(ctx, orbitSize, planetId, t);
  else drawEarthView(ctx, orbitSize, planetId, t);
  drawSkyBand(ctx, size.height - skyHeight, size.width, skyHeight, planetId, t);
}
