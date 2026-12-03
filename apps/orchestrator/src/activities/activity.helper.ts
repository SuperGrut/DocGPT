import { Context } from "@temporalio/activity";

import { toApplicationFailure } from "@docgpt/nestjs-libraries/temporal/temporal.errors";

/** Wraps an activity so permanent errors are marked non-retryable. */
export function guard<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R> => {
    try {
      return await fn(...args);
    } catch (e) {
      throw toApplicationFailure(e);
    }
  };
}

export const beat = () => {
  try {
    Context.current().heartbeat();
  } catch {
    /* not inside an activity */
  }
};

/**
 * Heartbeats on a timer for the whole call. The services also heartbeat per batch, but one slow LLM
 * call with its internal retries can run longer than the heartbeat timeout between two batches.
 */
export async function withHeartbeat<T>(
  fn: () => Promise<T>,
  everyMs = 20_000,
): Promise<T> {
  const timer = setInterval(beat, everyMs);
  beat();
  try {
    return await fn();
  } finally {
    clearInterval(timer);
  }
}
