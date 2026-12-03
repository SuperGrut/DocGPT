export const TASK_QUEUES = {
  light: "ingest-light", // load, chunk, status writes (CPU-bound)
  llm: "ingest-llm", // contextualize, embed (rate-limited by external APIs)
  maintenance: "maintenance",
} as const;

export const WORKFLOWS = {
  ingestDocument: "ingestDocument",
  sweepIngestion: "sweepIngestion",
  reconcileBilling: "reconcileBilling",
} as const;

/** One workflow per document: starting it twice while it runs is a no-op. */
export const ingestWorkflowId = (documentId: string) => `ingest-${documentId}`;
