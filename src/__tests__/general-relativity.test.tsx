// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openGR = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Einstein, 1915/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("general relativity in the app", () => {
  it("is playable, and the timeline no longer says coming soon anywhere", () => {
    render(<App />);
    const labels = screen.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? "");
    expect(labels.some((l) => l.includes("coming soon"))).toBe(false);
  });

  it("loads the 3D view lazily and falls back to text without WebGL", async () => {
    openGR();
    expect(screen.getByText(/is gravity really a force/)).toBeTruthy();
    expect(await screen.findByText(/This 3D view needs WebGL/)).toBeTruthy();
    expect(screen.queryByText(/follows the straightest path through that curved spacetime/)).toBeNull();
  });

  it("fires a light ray and reports Einstein's bend against Newton's", async () => {
    openGR();
    goToStep(/Thought Experiment/);
    fireEvent.change(await screen.findByRole("slider", { name: /Light ray passes/ }), { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: "Fire a light ray" }));
    expect(screen.getByText(/Einstein: bent/)).toBeTruthy();
    expect(screen.getByText(/Newton:/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("einstein-general-relativity/bend-light");
  });

  it("offers the curvature Math Forge and finds three right angles, then flatness up close", () => {
    openGR();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /what can "curved" even mean/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Curved Space/ })).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: /far the lower corners are from the pole/ }), { target: { value: "90" } });
    fireEvent.change(screen.getByRole("slider", { name: /far apart the lower corners are/ }), { target: { value: "90" } });
    expect(screen.getByText(/270\.0°/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("curvature/three-right-angles");
    fireEvent.change(screen.getByRole("slider", { name: /far the lower corners are from the pole/ }), { target: { value: "5" } });
    fireEvent.change(screen.getByRole("slider", { name: /far apart the lower corners are/ }), { target: { value: "10" } });
    expect(useAppStore.getState().completedChallengeKeys).toContain("curvature/flat-up-close");
  });

  it("ends the timeline with an open question", () => {
    openGR();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/what happens where both matter at once/)).toBeTruthy();
    expect(screen.getByText("This question is still open.")).toBeTruthy();
  });
});
