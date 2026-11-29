import { describe, expect, it } from "vitest";
import { content } from "..";
import { TARGET_DISTANCE, flightTime, projectileSnapshot } from "../../math-forge/vectors/projectile";
import { galileo, vectors } from "../galileo";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("galileo challenges", () => {
  const shoreDrop = challenge(galileo.challenges, "shore-drop");
  const sailorView = challenge(galileo.challenges, "sailor-view");

  it("each completes once a landing is watched from its frame", () => {
    expect(shoreDrop.isComplete({ framesWatched: [] })).toBe(false);
    expect(shoreDrop.isComplete({ framesWatched: ["shore"] })).toBe(true);
    expect(sailorView.isComplete({ framesWatched: ["shore"] })).toBe(false);
    expect(sailorView.isComplete({ framesWatched: ["shore", "ship"] })).toBe(true);
  });
});

describe("vectors challenge", () => {
  const hit = challenge(vectors.challenges, "hit-target");
  const exact = TARGET_DISTANCE / flightTime();

  it("completes within 2% of the target", () => {
    expect(hit.isComplete(projectileSnapshot(exact))).toBe(true);
    expect(hit.isComplete(projectileSnapshot(exact * 1.015))).toBe(true);
    expect(hit.isComplete(projectileSnapshot(exact * 1.05))).toBe(false);
    expect(hit.isComplete(projectileSnapshot(0))).toBe(false);
  });

  it("is reachable on the 0.1 m/s slider grid", () => {
    expect(hit.isComplete(projectileSnapshot(Math.round(exact * 10) / 10))).toBe(true);
  });
});

describe("galileo content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["galileo", "vectors"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(galileo.deepDive).toMatch(/^# The Motion You Cannot Feel/);
    expect(vectors.deepDive).toMatch(/^# Two Motions at Once/);
  });
});
