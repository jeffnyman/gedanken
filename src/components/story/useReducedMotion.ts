import { useSyncExternalStore } from "react";
import { onReducedMotionChange, prefersReducedMotion } from "../../state/motion";

/** Live value of the device's reduce-motion setting. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => onReducedMotionChange(() => notify()),
    prefersReducedMotion,
    () => false,
  );
}
