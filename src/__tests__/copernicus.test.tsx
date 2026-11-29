// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));
const start = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /Start with Copernicus/ }));
};

describe("copernicus in the app", () => {
  it("opens straight into the first era's simulation once started", () => {
    start();
    expect(screen.getByRole("img", { name: /Sun at the center \(Copernicus\)/ })).toBeTruthy();
    expect(screen.getByText(/then stops, backs up, and moves on again/)).toBeTruthy();
    expect(screen.queryByText(/trick of perspective/)).toBeNull();
  });

  it("switches to Ptolemy's Earth-centered view and completes that challenge", () => {
    start();
    goToStep(/Breakthrough/);
    fireEvent.click(screen.getByRole("radio", { name: "Earth at the center (Ptolemy)" }));
    expect(screen.getByRole("img", { name: /Earth at the center \(Ptolemy\)/ })).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("copernicus/earth-view");
  });

  it("offers the angle Math Forge at the breakthrough and finds Venus's greatest angle", () => {
    start();
    goToStep(/Breakthrough/);
    fireEvent.click(screen.getByRole("button", { name: /using only angles/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Circle Geometry/ })).toBeTruthy();
    const position = screen.getByRole("slider", { name: /Venus's position/ });
    fireEvent.change(position, { target: { value: "44" } });
    expect(screen.getByText(/as far as it ever gets/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("circle-geometry/greatest-elongation");
  });

  it("points the cliffhanger at Galileo", () => {
    start();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/why don't we feel it moving/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Next: Galileo Galilei/ })).toBeTruthy();
  });
});
