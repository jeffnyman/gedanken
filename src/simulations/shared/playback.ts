/**
 * Frame-rate independent playback. Pure, so every simulation advances its
 * engine by the same scaled delta and the rules are unit tested once.
 */

export type PlaybackMode = "playing" | "paused" | "slow-motion";

export const SLOW_MOTION_FACTOR = 0.25;

/** Fixed step used by Step Forward, in seconds of simulation time (one 60fps frame). */
export const STEP_FORWARD_SECONDS = 1 / 60;

/**
 * Upper bound on one frame's real delta, in seconds. A backgrounded tab can
 * report a multi-second gap; clamping keeps simulations from jumping.
 */
export const MAX_FRAME_SECONDS = 0.1;

export function playbackRate(mode: PlaybackMode): number {
  switch (mode) {
    case "playing":
      return 1;
    case "slow-motion":
      return SLOW_MOTION_FACTOR;
    case "paused":
      return 0;
  }
}

/**
 * Convert a real frame delta (seconds) into simulation time (seconds).
 * Never returns NaN, Infinity, or a negative value.
 */
export function simulationDelta(realSeconds: number, mode: PlaybackMode): number {
  if (!Number.isFinite(realSeconds) || realSeconds <= 0) return 0;
  return Math.min(realSeconds, MAX_FRAME_SECONDS) * playbackRate(mode);
}
