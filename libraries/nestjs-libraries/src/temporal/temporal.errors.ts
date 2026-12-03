import { ApplicationFailure } from "@temporalio/common";

/** Errors that retrying can't fix. Matched by name so this file doesn't import every module. */
const PERMANENT = new Set([
  "LoaderError",
  "UnsupportedFileTypeError",
  "ChunkerError",
  "ContextualizerError",
  "EmbedderError",
  "PlanLimitError",
]);

/**
 * Temporal retries every failure by default. Permanent ones must say so, or they loop until the
 * attempt cap. Request errors (embedder, contextualizer) carry their own `retryable` flag.
 */
export function toApplicationFailure(e: unknown): Error {
  if (e instanceof ApplicationFailure) return e;
  const err = e instanceof Error ? e : new Error(String(e));

  const flag = (err as { retryable?: unknown }).retryable;
  const permanent = typeof flag === "boolean" ? !flag : PERMANENT.has(err.name);

  return permanent
    ? ApplicationFailure.nonRetryable(err.message, err.name)
    : err;
}
