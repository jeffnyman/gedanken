import type { ColorToken } from "../../theme/tokens";

/** Apply a color role's stroke: its color plus its redundant dash pattern. */
export function strokeWith(ctx: CanvasRenderingContext2D, token: ColorToken, width = 2): void {
  ctx.strokeStyle = token.hex;
  ctx.lineWidth = width;
  ctx.setLineDash([...token.dash]);
}

export function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Direct label: glyph plus text, so meaning never depends on color alone. */
export function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  token: ColorToken | undefined,
  align: CanvasTextAlign = "left",
): void {
  ctx.setLineDash([]);
  ctx.font = "13px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = token?.hex ?? "#cbd5e1";
  ctx.fillText(token ? `${token.glyph} ${text}` : text, x, y);
}
