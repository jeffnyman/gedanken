import { BANDS, TARGET_ROPE_SPEED, displacement, type WavesMode } from "../../math-forge/waves/waves";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Meters of rope shown across the canvas. */
export const ROPE_LENGTH = 8;

export interface WavesScene {
  readonly mode: WavesMode;
  readonly time: number;
  readonly frequency: number;
  readonly wavelength: number;
  /** Light mode: wavelength in meters. */
  readonly lightWavelength: number;
}

function drawRope(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: WavesScene): void {
  const left = 30;
  const width = size.width - 60;
  const midY = size.height * 0.45;
  const amp = size.height * 0.16;
  const toX = (m: number) => left + (m / ROPE_LENGTH) * width;

  ctx.setLineDash([]);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 400; i++) {
    const m = (ROPE_LENGTH * i) / 400;
    const y = midY - amp * displacement(scene.frequency, scene.wavelength, m, scene.time);
    if (i === 0) ctx.moveTo(toX(m), y);
    else ctx.lineTo(toX(m), y);
  }
  ctx.stroke();

  // Follow one crest: it moves at frequency × wavelength.
  const speed = scene.frequency * scene.wavelength;
  const crest = ((((scene.wavelength / 4 + speed * scene.time) % ROPE_LENGTH) + ROPE_LENGTH) % ROPE_LENGTH);
  dot(ctx, toX(crest), midY - amp, 7, colors.light.hex);

  // Wavelength bracket.
  const bracketY = midY + amp + 30;
  strokeWith(ctx, colors.light, 1.5);
  ctx.setLineDash([]);
  const start = toX(0.2);
  const end = toX(0.2 + scene.wavelength);
  line(ctx, start, bracketY, end, bracketY);
  line(ctx, start, bracketY - 6, start, bracketY + 6);
  line(ctx, end, bracketY - 6, end, bracketY + 6);
  label(ctx, `one wavelength: ${scene.wavelength.toFixed(2)} m`, (start + end) / 2, bracketY + 16, colors.light, "center");

  // The pace marker, moving at the target speed.
  const marker = (((TARGET_ROPE_SPEED * scene.time) % ROPE_LENGTH) + ROPE_LENGTH) % ROPE_LENGTH;
  const mx = toX(marker);
  ctx.fillStyle = colors.moving.hex;
  ctx.beginPath();
  ctx.moveTo(mx, 20);
  ctx.lineTo(mx - 8, 6);
  ctx.lineTo(mx + 8, 6);
  ctx.closePath();
  ctx.fill();
  strokeWith(ctx, colors.moving, 1);
  line(ctx, mx, 22, mx, size.height - 40);

  label(ctx, "Crest (solid dot)", 12, size.height - 34, colors.light);
  label(ctx, `Pace marker: ${TARGET_ROPE_SPEED} m/s (dotted)`, 170, size.height - 34, colors.moving);
  label(ctx, `${ROPE_LENGTH} m of rope`, size.width - 12, size.height - 34, undefined, "right");
}

const LOG_MIN = -12;
const LOG_MAX = 3;

function drawLight(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: WavesScene): void {
  // A schematic wave: its drawn spacing grows with the real wavelength, but not to scale.
  const logW = Math.log10(scene.lightWavelength);
  const t = (logW - LOG_MIN) / (LOG_MAX - LOG_MIN);
  const shownWavelength = 18 + t * 260;
  const midY = size.height * 0.32;
  const amp = size.height * 0.12;
  ctx.setLineDash([]);
  ctx.strokeStyle = colors.light.hex;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 20; x <= size.width - 20; x += 2) {
    const y = midY - amp * Math.sin(2 * Math.PI * (x / shownWavelength - scene.time * 0.8));
    if (x === 20) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  label(ctx, "Light wave (drawn schematically, not to scale)", 12, 14, colors.light);

  // The spectrum, on a scale where each step is ten times longer.
  const left = 30;
  const width = size.width - 60;
  const top = size.height * 0.62;
  const height = 34;
  const toX = (w: number) => left + ((Math.log10(w) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * width;
  let previous = 10 ** LOG_MIN;
  for (const band of BANDS) {
    const x0 = toX(previous);
    const x1 = toX(Math.min(band.maxWavelength, 10 ** LOG_MAX));
    if (band.band === "visible") {
      const gradient = ctx.createLinearGradient(x0, 0, x1, 0);
      ["#7c3aed", "#2563eb", "#16a34a", "#eab308", "#f97316", "#dc2626"].forEach((c, i, all) =>
        gradient.addColorStop(i / (all.length - 1), c),
      );
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = "#1e293b";
    }
    ctx.fillRect(x0, top, x1 - x0, height);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, top, x1 - x0, height);
    const short = band.band === "visible" ? "Visible" : band.name;
    label(ctx, short, (x0 + x1) / 2, top + height + 14, undefined, "center");
    previous = band.maxWavelength;
  }
  label(ctx, "shorter wavelength, higher frequency", left, top - 12, undefined);
  label(ctx, "longer wavelength, lower frequency", left + width, top - 12, undefined, "right");

  const mx = toX(scene.lightWavelength);
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(mx, top - 2);
  ctx.lineTo(mx - 8, top - 16 + 0);
  ctx.lineTo(mx + 8, top - 16 + 0);
  ctx.closePath();
  ctx.fill();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  line(ctx, mx, top, mx, top + height);
}

export function drawWaves(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: WavesScene): void {
  if (scene.mode === "rope") drawRope(ctx, size, scene);
  else drawLight(ctx, size, scene);
}
