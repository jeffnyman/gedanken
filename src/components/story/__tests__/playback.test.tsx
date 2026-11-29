// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlaybackControls } from "../PlaybackControls";

const note = /Paused because your device is set to reduce motion/;

function reduceMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches, addEventListener: () => {}, removeEventListener: () => {} })),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PlaybackControls and reduced motion", () => {
  it("explains the pause when the device asks for reduced motion", () => {
    reduceMotion(true);
    render(<PlaybackControls mode="paused" onModeChange={() => {}} onStepForward={() => {}} />);
    expect(screen.getByText(note)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Step forward/ }).hasAttribute("disabled")).toBe(false);
  });

  it("drops the note once the learner presses Play", () => {
    reduceMotion(true);
    render(<PlaybackControls mode="playing" onModeChange={() => {}} onStepForward={() => {}} />);
    expect(screen.queryByText(note)).toBeNull();
  });

  it("shows no note for an ordinary pause", () => {
    reduceMotion(false);
    render(<PlaybackControls mode="paused" onModeChange={() => {}} onStepForward={() => {}} />);
    expect(screen.queryByText(note)).toBeNull();
  });
});
