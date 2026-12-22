const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const EDGE = 48;

/**
 * Finds which text items of a page belong to a cited passage. Text and punctuation differences
 * are ignored. If the exact passage isn't found (the text was reflowed), it looks for the
 * beginning and the end separately and highlights everything between them.
 * Returns the indexes of the matching items. Empty when nothing matches.
 */
export function findSnippetItemIndices(
  items: string[],
  snippet: string,
): Set<number> {
  const result = new Set<number>();
  const needle = normalize(snippet);
  if (needle.length < 8) return result;

  // One searchable string, remembering where each item starts inside it.
  let haystack = "";
  const ranges: Array<{ index: number; start: number; end: number }> = [];
  items.forEach((text, index) => {
    const normalized = normalize(text);
    if (!normalized) return;
    if (haystack) haystack += " ";
    ranges.push({
      index,
      start: haystack.length,
      end: haystack.length + normalized.length,
    });
    haystack += normalized;
  });

  let start = haystack.indexOf(needle);
  let end = start === -1 ? -1 : start + needle.length;

  if (start === -1) {
    const head = needle.slice(0, EDGE);
    const tail = needle.slice(-EDGE);
    const headAt = haystack.indexOf(head);
    if (headAt === -1) return result;
    const tailAt = haystack.indexOf(tail, headAt);
    const plausible =
      tailAt !== -1 && tailAt + tail.length - headAt <= needle.length * 2 + 200;
    start = headAt;
    end = plausible
      ? tailAt + tail.length
      : headAt + Math.min(needle.length, haystack.length - headAt);
  }

  for (const range of ranges) {
    if (range.end > start && range.start < end) result.add(range.index);
  }
  return result;
}
