import { describe, expect, it } from "vitest";
import { parseMarkdown } from "../markdown";

describe("parseMarkdown", () => {
  it("parses headings, paragraphs, lists, and quotes", () => {
    const source = [
      "# The Miracle Year",
      "",
      "In 1905 a patent clerk",
      "published four papers.",
      "",
      "- Photoelectric effect",
      "- Brownian motion",
      "",
      "> The most incomprehensible thing...",
    ].join("\n");
    expect(parseMarkdown(source)).toEqual([
      { type: "heading", level: 1, text: "The Miracle Year" },
      { type: "paragraph", text: "In 1905 a patent clerk published four papers." },
      { type: "list", items: ["Photoelectric effect", "Brownian motion"] },
      { type: "quote", text: "The most incomprehensible thing..." },
    ]);
  });

  it("treats HTML as plain text", () => {
    expect(parseMarkdown("<script>alert(1)</script>")).toEqual([
      { type: "paragraph", text: "<script>alert(1)</script>" },
    ]);
  });

  it("returns nothing for empty input", () => {
    expect(parseMarkdown("\n\n  \n")).toEqual([]);
  });
});
