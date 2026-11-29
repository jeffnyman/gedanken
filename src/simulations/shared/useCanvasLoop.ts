import { useEffect, useRef, type RefObject } from "react";
import { useAppStore } from "../../state";
import { STEP_FORWARD_SECONDS, simulationDelta } from "./playback";

export interface CanvasSize {
  /** CSS pixels. */
  readonly width: number;
  readonly height: number;
}

/**
 * Called once per animation frame with simulation seconds already scaled by
 * the playback mode (0 while paused, 0.25x in slow motion, plus one fixed
 * step per Step Forward press).
 */
export type FrameCallback = (ctx: CanvasRenderingContext2D, size: CanvasSize, simSeconds: number) => void;

/**
 * Drive a canvas with requestAnimationFrame. Handles device-pixel-ratio
 * sizing, reads playback mode without re-rendering React, and always calls
 * the latest `frame` so callers can close over current props.
 */
export function useCanvasLoop(canvasRef: RefObject<HTMLCanvasElement | null>, frame: FrameCallback): void {
  const frameRef = useRef(frame);
  frameRef.current = frame;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof requestAnimationFrame === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let pendingStepSeconds = 0;
    const unsubscribe = useAppStore.subscribe((state, previous) => {
      if (state.stepForwardRequests !== previous.stepForwardRequests && state.playbackMode === "paused") {
        pendingStepSeconds += STEP_FORWARD_SECONDS;
      }
    });

    let handle = 0;
    let last: number | undefined;
    const loop = (now: number) => {
      const realSeconds = last === undefined ? 0 : (now - last) / 1000;
      last = now;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const simSeconds = simulationDelta(realSeconds, useAppStore.getState().playbackMode) + pendingStepSeconds;
      pendingStepSeconds = 0;
      frameRef.current(ctx, { width, height }, simSeconds);
      handle = requestAnimationFrame(loop);
    };
    handle = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(handle);
      unsubscribe();
    };
  }, [canvasRef]);
}
