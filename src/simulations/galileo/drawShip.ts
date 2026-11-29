import {
  MAST_HEIGHT,
  fallTime,
  hasLanded,
  landingOffset,
  mastPosition,
  stoneInShoreFrame,
  toFrame,
  type Drop,
  type Frame,
  type Point,
} from "../../physics/galileo/ship";
import { colors } from "../../theme/tokens";
import { dot, label, line, strokeWith } from "../shared/draw";
import type { CanvasSize } from "../shared/useCanvasLoop";

/** Meters of shore visible across the canvas. */
export const VIEW_WIDTH = 70;
const HULL_LENGTH = 26;
const TRAIL_POINTS = 60;

export interface ShipScene {
  readonly time: number;
  readonly shipSpeed: number;
  readonly frame: Frame;
  readonly drop: Drop | undefined;
  readonly showAristotle: boolean;
  /** Shore x of the left edge of the view (shore frame only). */
  readonly viewLeft: number;
}

export function drawShip(ctx: CanvasRenderingContext2D, size: CanvasSize, scene: ShipScene): void {
  const scale = size.width / VIEW_WIDTH;
  const waterY = size.height - 60;
  const deckY = waterY - 24;
  const heightScale = Math.min(scale * 0.9, (deckY - 60) / MAST_HEIGHT);
  const mastNow = mastPosition(scene.shipSpeed, scene.time);
  // In the ship frame the mast sits at a fixed spot on screen; in the shore frame the shore holds still.
  const left = scene.frame === "ship" ? -VIEW_WIDTH * 0.55 : scene.viewLeft;
  /** A shore-frame point, as it appears right now in the chosen frame. */
  const toPx = (p: Point) => {
    const q = toFrame(p, scene.frame, scene.shipSpeed, scene.time);
    return { x: (q.x - left) * scale, y: deckY - q.y * heightScale };
  };
  const shoreX = (x: number) => (toFrame({ x, y: 0 }, scene.frame, scene.shipSpeed, scene.time).x - left) * scale;

  // Water, and fixed posts along the shore: the Earth-bound frame.
  ctx.setLineDash([]);
  ctx.fillStyle = "#0c1a2e";
  ctx.fillRect(0, waterY, size.width, size.height - waterY);
  strokeWith(ctx, colors.stationary, 2);
  const firstPost = Math.floor((left - 50) / 10) * 10;
  for (let x = firstPost; x < firstPost + VIEW_WIDTH + 120; x += 10) {
    const px = shoreX(x);
    if (px < -10 || px > size.width + 10) continue;
    line(ctx, px, size.height - 14, px, size.height - 34);
  }

  // The ship: the moving frame.
  const sternX = mastNow - HULL_LENGTH * 0.5;
  const bowX = mastNow + HULL_LENGTH * 0.5;
  const stern = toPx({ x: sternX, y: 0 });
  const bow = toPx({ x: bowX, y: 0 });
  const masthead = toPx({ x: mastNow, y: MAST_HEIGHT });
  const mastFoot = toPx({ x: mastNow, y: 0 });
  strokeWith(ctx, colors.moving, 3);
  ctx.beginPath();
  ctx.moveTo(stern.x, stern.y);
  ctx.lineTo(bow.x, bow.y);
  ctx.lineTo(bow.x - 14, waterY);
  ctx.lineTo(stern.x + 10, waterY);
  ctx.closePath();
  ctx.stroke();
  line(ctx, mastFoot.x, mastFoot.y, masthead.x, masthead.y);
  label(ctx, "Ship and mast (moving)", stern.x, waterY + 14, colors.moving);

  const drop = scene.drop;
  if (drop) {
    const end = Math.min(scene.time, drop.time + fallTime());
    const trail = (model: "galileo" | "aristotle") => {
      ctx.beginPath();
      for (let i = 0; i <= TRAIL_POINTS; i++) {
        const t = drop.time + ((end - drop.time) * i) / TRAIL_POINTS;
        const shore = stoneInShoreFrame(drop, t, model);
        // Each trail point is where the stone was at time t, seen from the chosen frame at that same t.
        const framed = toFrame(shore, scene.frame, scene.shipSpeed, t);
        const px = { x: (framed.x - left) * scale, y: deckY - framed.y * heightScale };
        if (i === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      }
      ctx.stroke();
    };

    if (scene.showAristotle && drop.shipSpeed > 0.05) {
      strokeWith(ctx, colors.failure, 2);
      trail("aristotle");
      const ghost = toPx(stoneInShoreFrame(drop, scene.time, "aristotle"));
      ctx.font = "15px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = colors.failure.hex;
      ctx.fillText(colors.failure.glyph, ghost.x, ghost.y);
      if (hasLanded(drop, scene.time)) {
        const behind = Math.abs(landingOffset(drop, "aristotle")).toFixed(1);
        label(ctx, `Aristotle: left ${behind} m behind the mast`, ghost.x, ghost.y - 34, colors.failure, "center");
      }
    }

    strokeWith(ctx, colors.light, 2);
    trail("galileo");
    const stone = toPx(stoneInShoreFrame(drop, scene.time, "galileo"));
    dot(ctx, stone.x, stone.y, 6, "#f8fafc");
    if (hasLanded(drop, scene.time)) {
      label(ctx, "Lands at the foot of the mast", stone.x + 12, stone.y - 18, colors.light);
    }
  } else {
    dot(ctx, masthead.x, masthead.y, 6, "#f8fafc");
  }

  label(ctx, scene.frame === "ship" ? "Seen from the deck (riding with the ship)" : "Seen from the shore", 12, 16, undefined);
  label(ctx, "Stone's path (solid)", 12, 36, colors.light);
  label(ctx, "Shore posts, fixed to the Earth (solid)", 12, 56, colors.stationary);
}
