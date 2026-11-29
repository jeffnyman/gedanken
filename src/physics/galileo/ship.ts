/**
 * Galileo's ship: a stone dropped from the top of a mast while the ship
 * glides at steady speed. Units: meters and seconds. Pure TypeScript.
 *
 * Positions are measured along the shore (x) and above the deck (y). The same
 * events can be described from the shore or from the ship; only the frame of
 * reference changes.
 */

export const G = 9.8;
export const MAST_HEIGHT = 20;
export const MAX_SHIP_SPEED = 10;

export type Frame = "shore" | "ship";
/** Galileo: the stone keeps the ship's sideways motion. Aristotle: it does not. */
export type Model = "galileo" | "aristotle";

export function clampShipSpeed(speed: number): number {
  if (Number.isNaN(speed)) return 0;
  return Math.min(Math.max(speed, 0), MAX_SHIP_SPEED);
}

/** Seconds for the stone to fall from the masthead to the deck. */
export function fallTime(height = MAST_HEIGHT): number {
  return Math.sqrt((2 * Math.max(height, 0)) / G);
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Drop {
  /** Shore time when the stone was let go. */
  readonly time: number;
  /** Shore position of the mast at that moment. */
  readonly mastX: number;
  readonly shipSpeed: number;
}

/** Where the mast is (shore frame) at time t, for a ship that passed x = 0 at t = 0. */
export function mastPosition(shipSpeed: number, t: number): number {
  return clampShipSpeed(shipSpeed) * t;
}

/**
 * Stone position in the shore frame at time t. Before landing it falls with
 * growing speed; after fallTime() it rests on the deck and rides along with
 * the ship wherever it landed.
 */
export function stoneInShoreFrame(drop: Drop, t: number, model: Model): Point {
  const v = clampShipSpeed(drop.shipSpeed);
  const elapsed = Math.max(t - drop.time, 0);
  const falling = Math.min(elapsed, fallTime());
  const sideways = model === "galileo" ? v * falling : 0;
  const ridingAfterLanding = v * Math.max(elapsed - fallTime(), 0);
  return { x: drop.mastX + sideways + ridingAfterLanding, y: MAST_HEIGHT - 0.5 * G * falling * falling };
}

/** Change frame: positions measured from the mast instead of from the shore. */
export function toFrame(point: Point, frame: Frame, shipSpeed: number, t: number): Point {
  if (frame === "shore") return point;
  return { x: point.x - mastPosition(shipSpeed, t), y: point.y };
}

export function hasLanded(drop: Drop, t: number): boolean {
  return t - drop.time >= fallTime();
}

/** Where the stone lands, measured from the foot of the mast (negative = behind it). */
export function landingOffset(drop: Drop, model: Model): number {
  const landTime = drop.time + fallTime();
  const stone = stoneInShoreFrame(drop, landTime, model);
  const mastAtLanding = drop.mastX + clampShipSpeed(drop.shipSpeed) * fallTime();
  return stone.x - mastAtLanding;
}

/** Data the module's challenges are judged on. */
export interface ShipSnapshot {
  /** Frames in which the learner has watched a stone land from a moving ship. */
  readonly framesWatched: readonly Frame[];
}
