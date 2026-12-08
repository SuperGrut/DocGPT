import { Injectable } from "@nestjs/common";

export class ContextualizerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContextualizerError";
  }
}

/**
 * `retryable`: 429, 5xx and network errors (handled by the provider's own backoff).
 * `fatal`: bad key, model or URL (401/403/404). Retrying or continuing is pointless, so the run aborts.
 */
export class ContextualizerRequestError extends ContextualizerError {
  constructor(
    message: string,
    readonly status?: number,
    readonly retryable = false,
    readonly fatal = false,
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "ContextualizerRequestError";
  }
}

export interface ContextualizeInput {
  /** The document, or the window of it that contains the chunk. Identical for every chunk in a window. */
  document: string;
  chunk: string;
  /** Upper bound for the generated context. */
  maxTokens: number;
}

export abstract class ChunkContextualizer {
  /** Registry name, for example "anthropic". */
  abstract readonly name: string;
  /** Model identifier. The service stores it, plus the prompt version, with every context. */
  abstract readonly model: string;
  /** How many chunks may be in flight at once. */
  abstract readonly maxConcurrency: number;
  /** Largest document window the model can take, in tokens. Leave room for the chunk and output. */
  abstract readonly maxDocumentTokens: number;

  /** False for the no-op provider: the service skips the whole step. */
  get enabled(): boolean {
    return true;
  }

  abstract contextualize(input: ContextualizeInput): Promise<string>;

  /** Called at boot for the selected provider. Throw if its config is missing. */
  validate(): void {}
}

export interface ContextualizerRegistration {
  target: any;
  provider: string;
}

export const CONTEXTUALIZER_METADATA = "chunk-contextualizer";

export function Contextualizer(params: { provider: string }) {
  return function (target: any) {
    Injectable()(target);

    const existing: ContextualizerRegistration[] =
      Reflect.getMetadata(CONTEXTUALIZER_METADATA, ChunkContextualizer) || [];

    if (existing.some((r) => r.provider === params.provider)) {
      throw new Error(`Duplicate contextualizer provider '${params.provider}'`);
    }

    existing.push({ target, provider: params.provider });

    Reflect.defineMetadata(
      CONTEXTUALIZER_METADATA,
      existing,
      ChunkContextualizer,
    );
  };
}
