// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ModuleConfig } from "../../../content/schema";
import { CatchUpNote } from "../CatchUpNote";
import { CliffhangerCard } from "../CliffhangerCard";
import { DeepDiveReader } from "../DeepDiveReader";
import { ResetProgress } from "../ResetProgress";
import { StepController } from "../StepController";
import { TimelineBar } from "../TimelineBar";
import { UnderTheHoodMath } from "../UnderTheHoodMath";

afterEach(cleanup);

const module = (id: ModuleConfig["id"], thinker: string, start: number): ModuleConfig => ({
  kind: "module",
  id,
  era: "einstein",
  thinker,
  title: id,
  years: { start },
  status: "draft",
  nextModuleId: null,
});

describe("StepController", () => {
  it("moves between steps with arrow keys and wraps around", () => {
    const onChange = vi.fn();
    render(<StepController activeStep="puzzle" onChange={onChange} panelId="panel" />);
    const puzzle = screen.getByRole("tab", { name: /The Puzzle/ });
    expect(puzzle.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(puzzle, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("experiment");
    fireEvent.keyDown(puzzle, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("breakthrough");
  });

  it("keeps only the active tab in the tab order", () => {
    render(<StepController activeStep="experiment" onChange={() => {}} panelId="panel" />);
    const tabIndexes = screen.getAllByRole("tab").map((tab) => tab.getAttribute("tabindex"));
    expect(tabIndexes).toEqual(["-1", "0", "-1"]);
  });
});

describe("UnderTheHoodMath", () => {
  it("hides formulas by default", () => {
    render(
      <UnderTheHoodMath show={false} onToggle={() => {}}>
        <span>γ = 1 / √(1 − v²)</span>
      </UnderTheHoodMath>,
    );
    expect(screen.queryByText(/γ =/)).toBeNull();
    expect(screen.getByRole("button", { name: "Under the Hood" }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("DeepDiveReader", () => {
  it("stays closed until asked and closes on Escape", () => {
    render(<DeepDiveReader title="Special Relativity" markdown={"# 1905\n\nA long story."} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Read the Full Story" }));
    expect(screen.getByRole("dialog", { name: "Special Relativity" })).toBeTruthy();
    expect(screen.getByText("A long story.")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is disabled when there is nothing to read", () => {
    render(<DeepDiveReader title="Draft" />);
    expect(screen.getByRole("button", { name: /Read the Full Story/ }).hasAttribute("disabled")).toBe(true);
  });
});

describe("CliffhangerCard", () => {
  it("offers both the next module and a later resolving module when they differ", () => {
    const onGoTo = vi.fn();
    const planck = module("planck", "Max Planck", 1900);
    const einstein = module("einstein-special-relativity", "Albert Einstein", 1905);
    render(
      <CliffhangerCard prompt="Light moves at c relative to what?" next={planck} resolvedBy={einstein} onGoTo={onGoTo} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Answered later by Albert Einstein/ }));
    expect(onGoTo).toHaveBeenCalledWith(einstein);
    expect(screen.getByRole("button", { name: /Next: Max Planck/ })).toBeTruthy();
  });

  it("shows an open question for the final module", () => {
    render(<CliffhangerCard prompt="What happens inside a black hole?" onGoTo={() => {}} />);
    expect(screen.getByText("This question is still open.")).toBeTruthy();
  });
});

describe("TimelineBar", () => {
  it("marks progress with glyphs and screen-reader text, not color alone", () => {
    const modules = [
      module("copernicus", "Nicolaus Copernicus", 1543),
      module("galileo", "Galileo Galilei", 1609),
      module("kepler", "Johannes Kepler", 1609),
    ];
    render(
      <TimelineBar
        modules={modules}
        currentModuleId="kepler"
        visitedModuleIds={["copernicus", "kepler"]}
        completedModuleIds={["copernicus"]}
        playableModuleIds={[]}
        onSelect={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Copernicus, 1543, completed, coming soon" }).textContent).toContain("✓");
    expect(screen.getByRole("button", { name: "Galilei, 1609, not yet visited, coming soon" }).textContent).toContain("○");
    expect(screen.getByRole("button", { name: "Kepler, 1609, visited, coming soon" }).getAttribute("aria-current")).toBe("step");
  });
});

describe("CatchUpNote", () => {
  it("offers to visit the skipped module or dismiss the note", () => {
    const onVisit = vi.fn();
    const onDismiss = vi.fn();
    const maxwell = module("maxwell", "James Clerk Maxwell", 1865);
    render(<CatchUpNote module={maxwell} text="Light is a wave." onVisit={onVisit} onDismiss={onDismiss} />);
    expect(screen.getByRole("complementary", { name: "Catch-up note" }).textContent).toContain("Previously: Light is a wave.");
    fireEvent.click(screen.getByRole("button", { name: /See how/ }));
    expect(onVisit).toHaveBeenCalledWith(maxwell);
    fireEvent.click(screen.getByRole("button", { name: /Dismiss/ }));
    expect(onDismiss).toHaveBeenCalledWith(maxwell);
  });
});

describe("ResetProgress", () => {
  it("requires confirmation before resetting", () => {
    const onReset = vi.fn();
    render(<ResetProgress onReset={onReset} />);
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    expect(onReset).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Reset progress" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
