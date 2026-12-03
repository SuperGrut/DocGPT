// Workflow code is bundled and replayed: no Nest, no DB, no Date.now(), no random. Imports are limited to
// @temporalio/workflow and TYPES from the activities file (type imports are erased).
import {
  ActivityFailure,
  ApplicationFailure,
  isCancellation,
  proxyActivities,
} from "@temporalio/workflow";

import type { IngestionActivities } from "../activities/ingestion.activities";

// Must equal TASK_QUEUES.llm. The bundler can't resolve path-aliased imports, so the literal lives here.
const LLM_QUEUE = "ingest-llm";

// No taskQueue means "the workflow's own queue", which is ingest-light.
const light = proxyActivities<IngestionActivities["light"]>({
  startToCloseTimeout: "10 minutes",
  retry: {
    maximumAttempts: 3,
    initialInterval: "5 seconds",
    backoffCoefficient: 2,
    maximumInterval: "1 minute",
  },
});

const llm = proxyActivities<IngestionActivities["llm"]>({
  taskQueue: LLM_QUEUE,
  startToCloseTimeout: "30 minutes",
  heartbeatTimeout: "2 minutes",
  retry: {
    maximumAttempts: 5,
    initialInterval: "10 seconds",
    backoffCoefficient: 2,
    maximumInterval: "5 minutes",
  },
});

export async function ingestDocument(documentId: string): Promise<void> {
  try {
    await light.markIngestion(documentId, "LOADING");
    await light.loadDocument(documentId);

    await light.markIngestion(documentId, "CHUNKING");
    await light.chunkDocument(documentId);

    await light.markIngestion(documentId, "CONTEXTUALIZING");
    await llm.contextualizeChunks(documentId); // does nothing when CONTEXTUALIZER_PROVIDER=none

    await light.markIngestion(documentId, "EMBEDDING");
    await llm.embedChunks(documentId);

    await light.markIngestion(documentId, "READY");
  } catch (e) {
    if (isCancellation(e)) throw e; // the document was deleted: nothing to record
    await light
      .markIngestion(documentId, "FAILED", userFacingMessage(e))
      .catch(() => undefined);
    throw e;
  }
}

/** The stored error is shown to users, so only known-safe messages pass through. Details stay in Temporal. */
function userFacingMessage(e: unknown): string {
  const cause = e instanceof ActivityFailure ? e.cause : undefined;
  if (
    cause instanceof ApplicationFailure &&
    cause.type === "UnsupportedFileTypeError"
  ) {
    return cause.message.slice(0, 300);
  }
  return "Processing failed. Please try again later.";
}
