// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openPlanck = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Planck, 1900/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("planck in the app", () => {
  it("opens on the catastrophe: classical physics, no takeaway", () => {
    openPlanck();
    expect(screen.getByText(/should blaze with endless ultraviolet light/)).toBeTruthy();
    expect(screen.getByText(/adds up to infinity: the ultraviolet catastrophe/)).toBeTruthy();
    expect(screen.queryByText(/can rarely afford even one/)).toBeNull();
  });

  it("switching to chunks stops the catastrophe", () => {
    openPlanck();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("checkbox", { name: /Energy comes in chunks/ }));
    expect(screen.getByText(/fades away beyond, matching the measurements/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("planck/packets");
  });

  it("a high-frequency probe shows a nearly empty wave", () => {
    openPlanck();
    goToStep(/Breakthrough/);
    fireEvent.click(screen.getByRole("checkbox", { name: /Energy comes in chunks/ }));
    fireEvent.change(screen.getByRole("slider", { name: /Probe frequency/ }), { target: { value: "1500" } });
    expect(screen.getByText(/holds .* of its fair share/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("planck/starved-wave");
  });

  it("builds the Math Forge from tiny chunks to costly ones", () => {
    openPlanck();
    goToStep(/Thought Experiment/);
    fireEvent.click(screen.getByRole("button", { name: /change how much energy each wave holds/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Boltzmann Weighting/ })).toBeTruthy();
    const slider = screen.getByRole("slider", { name: /Chunk size/ });
    fireEvent.change(slider, { target: { value: "0.05" } });
    expect(useAppStore.getState().completedChallengeKeys).toContain("discrete-sums/tiny-chunks");
    fireEvent.change(slider, { target: { value: "5" } });
    expect(useAppStore.getState().completedChallengeKeys).toContain("discrete-sums/costly-chunks");
  });

  it("asks whether light itself comes in packets, answered by Einstein", () => {
    openPlanck();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/is light itself made of packets/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Next: Albert Einstein/ })).toBeTruthy();
  });
});
