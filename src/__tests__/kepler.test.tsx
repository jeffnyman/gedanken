// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openKepler = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Kepler, 1609/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("kepler in the app", () => {
  it("opens on Tycho's data with a failing circle and no takeaway", () => {
    openKepler();
    expect(screen.getByText(/no circle, however cleverly placed/)).toBeTruthy();
    expect(screen.getByText(/degrees; Tycho's positions were good to about 2 arcminutes/)).toBeTruthy();
    expect(screen.queryByText(/with the Sun at one focus, moving fastest/)).toBeNull();
  });

  it("an off-center circle still fails, and the ellipse fits", () => {
    openKepler();
    goToStep(/Thought Experiment/);
    const offset = screen.getByRole("slider", { name: /Sun's distance from the orbit's center/ });
    fireEvent.change(offset, { target: { value: "0.144" } });
    expect(screen.getByText(/arcminutes; Tycho's positions were good to about 2/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).not.toContain("kepler/fit-tycho");

    fireEvent.click(screen.getByRole("radio", { name: "Ellipse with the Sun at a focus" }));
    fireEvent.change(offset, { target: { value: "0.1425" } });
    expect(screen.getByText(/within Tycho's accuracy/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("kepler/fit-tycho");
  });

  it("offers the conics Math Forge and finds the parabola", () => {
    openKepler();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /what other closed curves are there/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Conic Sections/ })).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: /Tilt of the cut/ }), { target: { value: "60" } });
    expect(screen.getByText(/The cut makes a parabola/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("conics/parabola");
    fireEvent.change(screen.getByRole("slider", { name: /Equal-time window/ }), { target: { value: "0" } });
    expect(useAppStore.getState().completedChallengeKeys).toContain("conics/fastest-stretch");
  });

  it("points the cliffhanger at Newton", () => {
    openKepler();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/what invisible pull from the Sun/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Next: Isaac Newton/ })).toBeTruthy();
  });
});
