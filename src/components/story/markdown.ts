/**
 * Minimal block-level Markdown parser for deep-dive prose: headings,
 * paragraphs, bullet lists, and block quotes. Inline text is rendered as
 * plain text by React (escaped), so no HTML from content is ever injected.
 */

export type MarkdownBlock =
  | { readonly type: "heading"; readonly level: 1 | 2 | 3; readonly text: string }
  | { readonly type: "paragraph"; readonly text: string }
  | { readonly type: "list"; readonly items: readonly string[] }
  | { readonly type: "quote"; readonly text: string };

export function parseMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const chunks = source.replace(/\r\n/g, "\n").split(/\n\s*\n/);

  for (const chunk of chunks) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    const first = lines[0];
    if (first === undefined) continue;

    const heading = /^(#{1,3})\s+(.*)$/.exec(first);
    if (heading && lines.length === 1) {
      const level = heading[1]?.length as 1 | 2 | 3;
      blocks.push({ type: "heading", level, text: heading[2] ?? "" });
    } else if (lines.every((line) => /^[-*]\s+/.test(line))) {
      blocks.push({ type: "list", items: lines.map((line) => line.replace(/^[-*]\s+/, "")) });
    } else if (lines.every((line) => line.startsWith(">"))) {
      blocks.push({ type: "quote", text: lines.map((line) => line.replace(/^>\s?/, "")).join(" ") });
    } else {
      blocks.push({ type: "paragraph", text: lines.join(" ") });
    }
  }

  return blocks;
}
