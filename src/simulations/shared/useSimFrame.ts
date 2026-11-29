import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { useAppStore } from "../../state";
import { STEP_FORWARD_SECONDS, simulationDelta } from "./playback";

/**
 * The Three.js counterpart of useCanvasLoop: calls `frame` every rendered
 * frame with simulation seconds scaled by the playback mode, plus one fixed
 * step for each Step Forward press while paused. Use inside a <Canvas>.
 */
export function useSimFrame(frame: (simSeconds: number) => void): void {
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const pending = useRef(0);

  useEffect(
    () =>
      useAppStore.subscribe((state, previous) => {
        if (state.stepForwardRequests !== previous.stepForwardRequests && state.playbackMode === "paused") {
          pending.current += STEP_FORWARD_SECONDS;
        }
      }),
    [],
  );

  useFrame((_, delta) => {
    const simSeconds = simulationDelta(delta, useAppStore.getState().playbackMode) + pending.current;
    pending.current = 0;
    frameRef.current(simSeconds);
  });
}
