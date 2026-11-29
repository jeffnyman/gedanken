// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openEinstein = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Einstein, 1905/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));
const slider = () => screen.getByRole("slider", { name: /Ship speed/ });

describe("einstein-special-relativity in the app", () => {
  it("is playable, so the timeline no longer says coming soon", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /^Einstein, 1905/ }).getAttribute("aria-label")).not.toMatch(
      /coming soon/,
    );
    expect(screen.getByRole("button", { name: /^Einstein, 1915/ }).getAttribute("aria-label")).toMatch(/coming soon/);
  });

  it("opens on the puzzle with the 1905 bridge and without revealing the takeaway", () => {
    openEinstein();
    expect(screen.getByText(/months after answering Planck's question/)).toBeTruthy();
    expect(screen.queryByText(/a moving clock must tick slower/)).toBeNull();
    expect(screen.getByRole("img", { name: /Two light clocks/ })).toBeTruthy();
    expect(screen.queryByText(/γ = 1/)).toBeNull();
  });

  it("completes the half-rate challenge from the speed slider", () => {
    openEinstein();
    goToStep(/Thought Experiment/);
    const challenges = screen.getByRole("list", { name: "Challenges" });
    expect(within(challenges).getByText(/Challenge:/)).toBeTruthy();
    fireEvent.change(slider(), { target: { value: "0.87" } });
    expect(within(challenges).getByText(/Done:/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("einstein-special-relativity/half-rate");
  });

  it("offers the Math Forge at the experiment step and returns to the module", () => {
    openEinstein();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /Exactly how much slower/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Math Forge/ })).toBeTruthy();
    expect(screen.getByRole("img", { name: /A right triangle/ })).toBeTruthy();

    fireEvent.change(slider(), { target: { value: "0.865" } });
    expect(screen.getByText(/Pythagoras tells you exactly how much the clock slows/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Back to Albert Einstein/ }));
    expect(screen.getByRole("button", { name: /Reopen Math Forge/ })).toBeTruthy();
  });

  it("reveals the takeaway and cliffhanger at the breakthrough", () => {
    openEinstein();
    goToStep(/Breakthrough/);
    expect(screen.getByText("If light moves at the same speed for everyone, a moving clock must tick slower.")).toBeTruthy();
    const cliffhanger = screen.getByRole("region", { name: "Cliffhanger" });
    expect(within(cliffhanger).getByText(/is gravity really a force/)).toBeTruthy();
  });

  it("shows formulas only behind Under the Hood", () => {
    openEinstein();
    fireEvent.click(screen.getByRole("button", { name: "Under the Hood" }));
    expect(screen.getByText(/γ = 1 \/ √\(1 − v²\/c²\)/)).toBeTruthy();
  });
});
