// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";
import { STORAGE_KEY } from "../state/store";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const catchUp = () => screen.queryByRole("complementary", { name: "Catch-up note" });

describe("App shell", () => {
  it("welcomes first-time visitors without marking anything visited", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 2, name: "Frames of Reference" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Timeline of thinkers" })).toBeTruthy();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset progress" })).toBeNull();
    expect(screen.getByRole("button", { name: /^Copernicus, 1543/ }).getAttribute("aria-current")).toBeNull();
    expect(useAppStore.getState().visitedModuleIds).toEqual([]);
  });

  it("starts with Copernicus, with no formulas showing", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Copernicus, 1543/ }));
    expect(screen.getByRole("tab", { name: /The Puzzle/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("button", { name: "Under the Hood" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(catchUp()).toBeNull();
    expect(useAppStore.getState().visitedModuleIds).toEqual(["copernicus"]);
  });

  it("can start from any era on the timeline", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^Newton, 1687/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Isaac Newton/ })).toBeTruthy();
  });

  it("returns to the welcome screen after resetting progress", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Start with Copernicus/ }));
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset" }));
    expect(screen.getByRole("heading", { level: 2, name: "Frames of Reference" })).toBeTruthy();
  });

  it("lets a learner jump ahead and shows a catch-up note for the skipped era", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Planck/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Max Planck/ })).toBeTruthy();
    expect(catchUp()?.textContent).toContain("Previously: Maxwell showed that light is a wave");
  });

  it("follows the catch-up note back to the skipped era", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Planck/ }));
    fireEvent.click(screen.getByRole("button", { name: /See how/ }));
    expect(screen.getByRole("heading", { level: 2, name: /James Clerk Maxwell/ })).toBeTruthy();
  });

  it("does not show the note again after it is dismissed", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Planck/ }));
    fireEvent.click(screen.getByRole("button", { name: /Dismiss/ }));
    expect(catchUp()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Copernicus/ }));
    fireEvent.click(screen.getByRole("button", { name: /Planck/ }));
    expect(catchUp()).toBeNull();
  });

  it("saves progress to localStorage", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Kepler/ }));
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.state.currentModuleId).toBe("kepler");
  });
});
