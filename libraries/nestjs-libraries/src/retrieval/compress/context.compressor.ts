import { Injectable } from "@nestjs/common";

import { TokenCounter } from "../../chunker/chunker.interface";
import type { Passage, ScoredChunk } from "../retrieval.types";

/**
 * Cheap, deterministic compression that keeps citations intact:
 *  1. drop chunks scoring below minScore (only meaningful after a reranker)
 *  2. stitch consecutive chunks of a document into one passage, removing the chunker's overlap
 *  3. fit the passages into a token budget, best first
 */
@Injectable()
export class ContextCompressor {
  constructor(private readonly tokens: TokenCounter) {}

  compress(input: {
    chunks: ScoredChunk[];
    maxTokens: number;
    minScore?: number;
  }): Passage[] {
    const minScore = input.minScore ?? 0;
    const kept =
      minScore > 0
        ? input.chunks.filter((c) => c.score >= minScore)
        : input.chunks;
    const passages = this.stitch(kept).sort((a, b) => b.score - a.score);

    const out: Passage[] = [];
    let used = 0;
    for (const p of passages) {
      const tokens = this.tokens.count(p.text);
      if (used + tokens > input.maxTokens) continue; // a smaller passage may still fit
      out.push(p);
      used += tokens;
    }
    if (!out.length && passages.length) out.push(passages[0]); // never hand back nothing if we found something
    return out;
  }

  private stitch(chunks: ScoredChunk[]): Passage[] {
    const groups = new Map<string, ScoredChunk[]>();
    for (const c of chunks) {
      const group = groups.get(c.documentId);
      if (group) group.push(c);
      else groups.set(c.documentId, [c]);
    }

    const passages: Passage[] = [];
    for (const group of groups.values()) {
      group.sort((a, b) => a.index - b.index);

      let run: ScoredChunk[] = [];
      const flush = () => {
        if (run.length) passages.push(toPassage(run));
        run = [];
      };
      for (const c of group) {
        if (run.length && c.index !== run[run.length - 1].index + 1) flush();
        run.push(c);
      }
      flush();
    }
    return passages;
  }
}

function toPassage(run: ScoredChunk[]): Passage {
  let text = run[0].text;
  for (const c of run.slice(1)) text = mergeOverlap(text, c.text);

  const best = run.reduce((a, b) => (b.score > a.score ? b : a));
  const starts = run
    .map((c) => c.pageStart)
    .filter((p): p is number => p !== null);
  const ends = run.map((c) => c.pageEnd).filter((p): p is number => p !== null);

  return {
    chunkId: best.id,
    documentId: best.documentId,
    fileName: best.fileName,
    text,
    pageStart: starts.length ? Math.min(...starts) : null,
    pageEnd: ends.length ? Math.max(...ends) : null,
    score: best.score,
  };
}

/**
 * The chunker opens each chunk with the tail of the previous one. Find that shared run of words
 * (whitespace-tolerant, at least 3 words) and append only what is new.
 */
export function mergeOverlap(a: string, b: string): string {
  const aWords = [...a.matchAll(/\S+/g)].map((m) => m[0]);
  const bWords = [...b.matchAll(/\S+/g)];
  const max = Math.min(200, aWords.length, bWords.length);

  for (let m = max; m >= 3; m--) {
    let same = true;
    for (let i = 0; i < m; i++) {
      if (aWords[aWords.length - m + i] !== bWords[i][0]) {
        same = false;
        break;
      }
    }
    if (!same) continue;

    if (m === bWords.length) return a; // b is entirely contained in a
    const lastShared = bWords[m - 1];
    const next = bWords[m];
    const separator = b.slice(
      lastShared.index! + lastShared[0].length,
      next.index!,
    );
    return a.trimEnd() + separator + b.slice(next.index!);
  }
  return `${a}\n\n${b}`;
}
