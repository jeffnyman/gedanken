// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openNewton = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Newton, 1687/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("newton in the app", () => {
  it("opens on the puzzle with the cannon and the derivatives badge, but no takeaway", () => {
    openNewton();
    expect(screen.getByRole("img", { name: /Newton's cannon/ })).toBeTruthy();
    expect(screen.getByText(/does the sky obey different rules/)).toBeTruthy();
    expect(screen.queryByText(/same gravity that pulls an apple down/)).toBeNull();
    expect(screen.getByRole("button", { name: /dividing by zero/ })).toBeTruthy();
  });

  it("fires the cannon", () => {
    openNewton();
    fireEvent.click(screen.getByRole("button", { name: "Fire the cannon" }));
    expect(screen.getByText("In flight…")).toBeTruthy();
  });

  it("lets the learner hit the 0 ÷ 0 wall, then close in on the tangent", () => {
    openNewton();
    fireEvent.click(screen.getByRole("button", { name: /dividing by zero/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Derivatives/ })).toBeTruthy();
    const gap = screen.getByRole("slider", { name: /Gap to the second point/ });

    fireEvent.change(gap, { target: { value: "0" } });
    expect(screen.getByText(/there is no average speed to compute/)).toBeTruthy();

    fireEvent.change(gap, { target: { value: "40" } });
    expect(screen.getByText(/settling on the speed at that instant/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("derivatives/tangent-match");
    expect(screen.getByText(/the speed at a single instant\./)).toBeTruthy();
  });

  it("offers integrals at the experiment step and completes it with enough slices through air", () => {
    openNewton();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /add up the total distance/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Integrals/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: "Falling through air" }));
    const slices = screen.getByRole("slider", { name: /Number of slices/ });
    fireEvent.change(slices, { target: { value: "40" } });
    expect(useAppStore.getState().completedChallengeKeys).not.toContain("integrals/air-slices");
    fireEvent.change(slices, { target: { value: "120" } });
    expect(useAppStore.getState().completedChallengeKeys).toContain("integrals/air-slices");
  });

  it("points the cliffhanger at Maxwell", () => {
    openNewton();
    goToStep(/Breakthrough/);
    const cliffhanger = screen.getByRole("region", { name: "Cliffhanger" });
    expect(within(cliffhanger).getByText(/what carries a force/)).toBeTruthy();
    expect(within(cliffhanger).getByRole("button", { name: /Next: James Clerk Maxwell/ })).toBeTruthy();
  });
});
