import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { colors } from "../tokens";

const css = readFileSync(fileURLToPath(new URL("../../index.css", import.meta.url)), "utf8");

describe("color tokens", () => {
  it.each(Object.entries(colors))("%s matches the Tailwind theme in index.css", (_role, token) => {
    expect(css).toContain(`${token.cssVar}: ${token.hex};`);
  });

  it("gives every role a distinct glyph so color is never the only cue", () => {
    const glyphs = Object.values(colors).map((t) => t.glyph);
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });

  it("draws failure elements with a dashed stroke", () => {
    expect(colors.failure.lineStyle).toBe("dashed");
    expect(colors.failure.dash.length).toBeGreaterThan(0);
  });

  it("distinguishes light from failure by line style, not just color", () => {
    expect(colors.light.lineStyle).not.toBe(colors.failure.lineStyle);
  });

  it("keeps dash patterns consistent with line styles", () => {
    for (const token of Object.values(colors)) {
      expect(token.dash.length === 0).toBe(token.lineStyle === "solid");
    }
  });
});
