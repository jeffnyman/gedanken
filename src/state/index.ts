import { content, timeline } from "../content";
import { onReducedMotionChange, prefersReducedMotion } from "./motion";
import { createAppStore } from "./store";

const first = timeline[0];
if (first === undefined) throw new Error("Content has no modules");

/** localStorage when available (it can throw in private modes or be absent in tests). */
function browserStorage(): Storage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

const storage = browserStorage();

export const useAppStore = createAppStore(first.id, {
  known: {
    modules: content.modules.map((m) => m.id),
    mathForges: content.mathForges.map((f) => f.id),
  },
  ...(storage ? { storage } : {}),
  // Respect the device's reduced-motion setting: start paused, so nothing moves until the learner presses Play.
  initialPlayback: prefersReducedMotion() ? "paused" : "playing",
});

// If the setting is switched on mid-session, pause. Switching it off never starts motion by itself.
onReducedMotionChange((reduce) => {
  if (reduce) useAppStore.getState().setPlaybackMode("paused");
});
