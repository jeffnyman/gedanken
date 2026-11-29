// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../App";

afterEach(cleanup);

describe("App shell", () => {
  it("boots straight into the first era with no formulas showing", () => {
    render(<App />);
    expect(screen.getByRole("navigation", { name: "Timeline of thinkers" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /The Puzzle/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("button", { name: "Under the Hood" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("navigates to another era from the timeline", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Planck/ }));
    expect(screen.getByRole("heading", { level: 2, name: /Max Planck/ })).toBeTruthy();
  });
});
