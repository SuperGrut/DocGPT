/**
 * ALL backend-specific names live here. The values below are PLACEHOLDERS,
 * guessed from your ingestion pipeline and the sample response. When the real
 * enums are final, edit this file only.
 */

// The four calm steps the user sees. The backend has more stages than this.
export type FileStep = "upload" | "read" | "index" | "ready";

export const FILE_STEPS: ReadonlyArray<{ id: FileStep; label: string }> = [
  { id: "upload", label: "Upload" },
  { id: "read", label: "Read" },
  { id: "index", label: "Index" },
  { id: "ready", label: "Ready" },
];

// Top-level `status` values from the backend. Placeholders.
export const FILE_STATUS = {
  pending: "PENDING", // uploaded, workflow not started yet
  processing: "PROCESSING", // the workflow is running, see `processing.stage`
  ready: "READY",
  failed: "FAILED",
} as const;

export interface StageConfig {
  /** Value of `processing.stage` from the backend. */
  id: string;
  /** What the user reads while this stage runs. */
  label: string;
  /** Which of the four steps this stage belongs to. */
  step: FileStep;
  /**
   * Share of its step's progress bar. The bar runs across all stages of a step,
   * so it never jumps back to 0 when a stage changes. Order in the list = order they run.
   */
  weight: number;
  /** Noun for the "180 of 250 chunks" detail. Optional. */
  unit?: string;
}

// Placeholders, in the order they run.
export const STAGES: ReadonlyArray<StageConfig> = [
  {
    id: "PARSING",
    label: "Reading your document",
    step: "read",
    weight: 1,
    unit: "pages",
  },
  {
    id: "CHUNKING",
    label: "Splitting into sections",
    step: "index",
    weight: 1,
    unit: "sections",
  },
  {
    id: "CONTEXTUALIZING",
    label: "Adding context",
    step: "index",
    weight: 3,
    unit: "sections",
  },
  {
    id: "EMBEDDING",
    label: "Indexing",
    step: "index",
    weight: 3,
    unit: "chunks",
  },
];

export interface FailureConfig {
  title: string;
  hint?: string;
  retryable: boolean;
}

// Keyed by the error `code` from a FAILED response. Placeholders: the real codes and shape are still unknown.
export const FAILURES: Record<string, FailureConfig> = {
  PASSWORD_PROTECTED: {
    title: "This file is password protected",
    hint: "Remove the password and upload it again.",
    retryable: false,
  },
  NO_TEXT_FOUND: {
    title: "We couldn't find any text in this file",
    hint: "Scanned documents are not supported yet.",
    retryable: false,
  },
  TOO_LARGE: {
    title: "This file is too large",
    hint: "Try a smaller file.",
    retryable: false,
  },
  UNSUPPORTED_TYPE: {
    title: "This file type isn't supported yet",
    retryable: false,
  },
};

/** Used for any failure code that isn't listed above. */
export const FAILURE_FALLBACK: FailureConfig = {
  title: "Something went wrong while processing this file",
  hint: "Try again. If it keeps failing, upload the file again.",
  retryable: true,
};

/** Failures detected in the browser, not reported by the backend. */
export const CLIENT_FAILURES: Record<
  "UPLOAD_FAILED" | "UPLOAD_INTERRUPTED",
  FailureConfig
> = {
  UPLOAD_FAILED: {
    title: "The upload didn't finish",
    hint: "Check your connection and try again.",
    retryable: true,
  },
  UPLOAD_INTERRUPTED: {
    title: "The upload was interrupted",
    hint: "Upload the file again to continue.",
    retryable: true,
  },
};

/** Show "taking longer than usual" when nothing has progressed for this long. */
export const STALLED_AFTER_MS = 2 * 60_000;

/** How often to ask the backend, slowing down the longer we wait. */
export const POLL = {
  fastMs: 2_000,
  fastUntilMs: 30_000,
  mediumMs: 3_000,
  mediumUntilMs: 120_000,
  slowMs: 5_000,
} as const;
