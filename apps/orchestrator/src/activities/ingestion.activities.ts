import type { IngestionRepository } from "../ingestion.repository";
import { beat, guard, withHeartbeat } from "./activity-helpers";

export type IngestionStage =
  "LOADING" | "CHUNKING" | "CONTEXTUALIZING" | "EMBEDDING" | "READY" | "FAILED";

/** Structural types: your real services satisfy these, so this file imports none of them. */
export interface IngestionDeps {
  loader: { load(documentId: string): Promise<object> };
  chunker: { chunk(documentId: string): Promise<object> };
  contextualizer: {
    contextualize(documentId: string, onProgress?: () => void): Promise<object>;
  };
  embedder: {
    embed(documentId: string, onBatch?: () => void): Promise<object>;
  };
  repo: Pick<IngestionRepository, "setState">;
}

/**
 * Each activity is a thin call into an existing service. They return references only (ids and
 * counts), so payloads and workflow history stay small.
 */
export function createIngestionActivities(d: IngestionDeps) {
  return {
    /** Runs on the workflow's own queue (ingest-light). */
    light: {
      markIngestion: guard(
        async (documentId: string, stage: IngestionStage, error?: string) => {
          await d.repo.setState(documentId, {
            status:
              stage === "READY"
                ? "READY"
                : stage === "FAILED"
                  ? "FAILED"
                  : "PROCESSING",
            stage: stage === "READY" || stage === "FAILED" ? null : stage,
            error: stage === "FAILED" ? (error ?? "Processing failed") : null,
          });
        },
      ),
      loadDocument: guard((documentId: string) => d.loader.load(documentId)),
      chunkDocument: guard((documentId: string) => d.chunker.chunk(documentId)),
    },
    /** Runs on ingest-llm: external APIs, long-running, heartbeating. */
    llm: {
      contextualizeChunks: guard((documentId: string) =>
        withHeartbeat(() => d.contextualizer.contextualize(documentId, beat)),
      ),
      embedChunks: guard((documentId: string) =>
        withHeartbeat(() => d.embedder.embed(documentId, beat)),
      ),
    },
  };
}

export type IngestionActivities = ReturnType<typeof createIngestionActivities>;
