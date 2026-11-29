// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { REDUCED_MOTION_QUERY, onReducedMotionChange, prefersReducedMotion } from "../motion";

type Listener = (event: { matches: boolean }) => void;

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<Listener>();
  const mq = {
    matches,
    media: REDUCED_MOTION_QUERY,
    addEventListener: (_: string, l: Listener) => listeners.add(l),
    removeEventListener: (_: string, l: Listener) => listeners.delete(l),
  };
  vi.stubGlobal("matchMedia", vi.fn(() => mq));
  return {
    change(next: boolean) {
      mq.matches = next;
      for (const l of listeners) l({ matches: next });
    },
    listenerCount: () => listeners.size,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("prefersReducedMotion", () => {
  it("reads the device setting", () => {
    mockMatchMedia(true);
    expect(prefersReducedMotion()).toBe(true);
    mockMatchMedia(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("is false where matchMedia does not exist", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(false);
    expect(() => onReducedMotionChange(() => {})()).not.toThrow();
  });
});

describe("onReducedMotionChange", () => {
  it("reports changes and unsubscribes cleanly", () => {
    const media = mockMatchMedia(false);
    const seen: boolean[] = [];
    const stop = onReducedMotionChange((reduce) => seen.push(reduce));
    media.change(true);
    media.change(false);
    stop();
    media.change(true);
    expect(seen).toEqual([true, false]);
    expect(media.listenerCount()).toBe(0);
  });
});
