// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { useAppStore } from "../state";

beforeEach(() => {
  useAppStore.getState().resetProgress();
});
afterEach(cleanup);

const openMaxwell = () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /^Maxwell, 1831/ }));
};
const goToStep = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));

describe("maxwell in the app", () => {
  it("opens on Faraday's puzzle with the field and no takeaway", () => {
    openMaxwell();
    expect(screen.getByText(/when does a distant one find out/)).toBeTruthy();
    expect(screen.getByRole("img", { name: /lines of force filling space/ })).toBeTruthy();
    expect(screen.queryByText(/that speed is the speed of light/)).toBeNull();
  });

  it("jolts and shakes the charge", () => {
    openMaxwell();
    fireEvent.click(screen.getByRole("button", { name: "Jolt the charge" }));
    expect(screen.getByText(/Watch the bend travel outward/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start shaking" }));
    expect(screen.getByRole("button", { name: "Stop shaking" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("offers the waves Math Forge at the breakthrough and completes both challenges", () => {
    openMaxwell();
    goToStep(/Breakthrough/);
    fireEvent.click(screen.getByRole("button", { name: /how are speed, frequency, and wavelength tied together/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Waves, Frequency/ })).toBeTruthy();

    fireEvent.change(screen.getByRole("slider", { name: /^Wavelength/ }), { target: { value: "2" } });
    expect(screen.getByText(/keeping pace with the marker/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("waves/match-speed");

    fireEvent.click(screen.getByRole("radio", { name: "Light (speed fixed)" }));
    fireEvent.change(screen.getByRole("slider", { name: /Wavelength/ }), { target: { value: "-6.26" } });
    expect(screen.getByText(/visible light/)).toBeTruthy();
    expect(useAppStore.getState().completedChallengeKeys).toContain("waves/find-visible");
  });

  it("points the cliffhanger at Einstein while Planck comes next", () => {
    openMaxwell();
    goToStep(/Breakthrough/);
    expect(screen.getByText(/but c relative to what/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Next: Max Planck/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Answered later by Albert Einstein \(1905\)/ })).toBeTruthy();
  });
});
