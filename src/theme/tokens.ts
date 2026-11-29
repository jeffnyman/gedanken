/**
 * Shared color language for every era and Math Forge.
 *
 * Simulations import these tokens; they never hard-code colors. Every role
 * pairs its color with a redundant, non-color cue (line style plus a marker
 * or glyph) so the meaning survives for colorblind learners.
 */

export type ColorRole = "stationary" | "moving" | "light" | "failure";

export type LineStyle = "solid" | "dashed" | "dotted";

export interface ColorToken {
  /** Hex value used by canvas renderers. */
  readonly hex: string;
  /** CSS custom property defined in src/index.css (Tailwind theme). */
  readonly cssVar: string;
  /** Redundant cue: stroke style for lines in this role. */
  readonly lineStyle: LineStyle;
  /** Canvas setLineDash pattern matching lineStyle (empty array = solid). */
  readonly dash: readonly number[];
  /** Redundant cue: glyph shown in legends and labels. */
  readonly glyph: string;
  /** Plain-English meaning of the role, for legends and screen readers. */
  readonly meaning: string;
}

export const colors: Readonly<Record<ColorRole, ColorToken>> = {
  stationary: {
    hex: "#38bdf8",
    cssVar: "--color-stationary",
    lineStyle: "solid",
    dash: [],
    glyph: "■",
    meaning: "Stationary or Earth-bound frame; secant lines",
  },
  moving: {
    hex: "#fbbf24",
    cssVar: "--color-moving",
    lineStyle: "dotted",
    dash: [2, 4],
    glyph: "▲",
    meaning: "Moving or celestial frame; tangent lines",
  },
  light: {
    hex: "#34d399",
    cssVar: "--color-light",
    lineStyle: "solid",
    dash: [],
    glyph: "●",
    meaning: "Light rays, quantum packets, accumulated area slices",
  },
  failure: {
    hex: "#fb7185",
    cssVar: "--color-failure",
    lineStyle: "dashed",
    dash: [8, 6],
    glyph: "⚠",
    meaning: "Classical failure or paradox",
  },
};
