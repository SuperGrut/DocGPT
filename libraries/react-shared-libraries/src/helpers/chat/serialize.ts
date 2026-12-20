import type { JSONContent } from "@tiptap/react";

/** Keeps spaces outside the markers: "**bold **" would not render as bold. */
function wrap(text: string, marker: string): string {
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  if (!match || !match[2]) return text;
  return `${match[1]}${marker}${match[2]}${marker}${match[3]}`;
}

function inlineToMarkdown(nodes: JSONContent[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === "hardBreak") return "\n";
      let text = node.text ?? "";
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = wrap(text, "**");
        else if (mark.type === "italic") text = wrap(text, "*");
        // Underline has no Markdown form, so it only exists in what you see.
      }
      return text;
    })
    .join("");
}

/** What the model receives: the composer's document as Markdown. Empty when there is no text. */
export function docToMarkdown(doc: JSONContent): string {
  return (doc.content ?? [])
    .map((block) => inlineToMarkdown(block.content))
    .join("\n\n")
    .trim();
}
