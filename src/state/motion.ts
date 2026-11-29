/**
 * The device's "reduce motion" accessibility setting. Pure browser helpers
 * with no React; every function is safe where matchMedia does not exist.
 */

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function query(): MediaQueryList | undefined {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY);
  } catch {
    return undefined;
  }
}

export function prefersReducedMotion(): boolean {
  return query()?.matches ?? false;
}

/** Call `listener` whenever the setting changes. Returns an unsubscribe function. */
export function onReducedMotionChange(listener: (reduce: boolean) => void): () => void {
  const mq = query();
  if (!mq) return () => {};
  const handler = (event: MediaQueryListEvent) => listener(event.matches);
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}
