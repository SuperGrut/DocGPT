interface PromptGroup {
  exts: string[];
  prompts: string[];
}

// One entry per kind of file. A new file type with its own questions is one new entry.
const GROUPS: PromptGroup[] = [
  {
    exts: ["xls", "xlsx", "csv"],
    prompts: [
      "Summarize this spreadsheet",
      "Which rows or values stand out?",
      "What are the totals by category?",
    ],
  },
];

const DEFAULT_PROMPTS = [
  "Summarize this document",
  "What are the key takeaways?",
  "List any dates, numbers or deadlines",
];

export function getSuggestedPrompts(ext: string): string[] {
  const lower = ext.toLowerCase();
  return GROUPS.find((g) => g.exts.includes(lower))?.prompts ?? DEFAULT_PROMPTS;
}
