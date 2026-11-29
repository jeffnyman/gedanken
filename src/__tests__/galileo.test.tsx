// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openGalileo = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Galilei, 1609/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("galileo in the app", () => {
  it("opens on the tower puzzle with the ship, without giving away the answer", () => {
    openGalileo();
    expect(screen.getByText(/shouldn't a stone dropped from a tower be left behind/)).toBeTruthy();
    expect(screen.getByRole("img", { name: /Watch from the shore: a ship sailing/ })).toBeTruthy();
    expect(screen.queryByText(/no experiment on board can tell you/)).toBeNull();
  });

  it("drops the stone and switches to the deck view", () => {
    openGalileo();
    fireEvent.click(screen.getByRole("button", { name: "Drop the stone" }));
    expect(screen.getByText("Falling…")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Ride on the deck" }));
    expect(screen.getByRole("img", { name: /Ride on the deck/ })).toBeTruthy();
  });

  it("offers the vectors Math Forge at the experiment step and hits the target", () => {
    openGalileo();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /what shape is its path/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Vectors & Parabolas/ })).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: /Sideways speed/ }), { target: { value: "8.9" } });
    expect(screen.getByText(/right on the target/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("vectors/hit-target");
  });

  it("points the cliffhanger at Kepler and Tycho's data", () => {
    openGalileo();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/Tycho Brahe's careful records of Mars/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Next: Johannes Kepler/ })).toBeTruthy();
  });
});
