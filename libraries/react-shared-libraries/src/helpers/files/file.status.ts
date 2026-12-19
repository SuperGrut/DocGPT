import {
  CLIENT_FAILURES,
  FAILURE_FALLBACK,
  FAILURES,
  FILE_STATUS,
  POLL,
  STAGES,
  STALLED_AFTER_MS,
  type FileStep,
  type StageConfig,
} from "@docgpt/react/helpers/files/file.status.config";

/* ---------- What the backend sends (from your sample; error shape is a guess) ---------- */

export interface FileProcessingDto {
  stage?: string;
  /** Progress inside the current stage. */
  percent?: number;
  done?: number;
  total?: number;
  stageStartedAt?: string;
  lastProgressAt?: string;
}

export interface FileErrorDto {
  code?: string;
  message?: string;
  retryable?: boolean;
}

// status and stage are plain strings on purpose: a value we don't know about must still flow through.
export interface FileStatusDto {
  id: string;
  status: string;
  processing?: FileProcessingDto | null;
  error?: FileErrorDto | null;
}

/** What the browser knows about an upload in progress (kept in a Zustand store later). */
export interface ClientUpload {
  state: "uploading" | "failed" | "interrupted";
  /** 0 to 100 */
  percent?: number;
}

/* ---------- What the UI consumes ---------- */

export type FilePhase = "uploading" | "processing" | "ready" | "failed";

export interface FileFailure {
  title: string;
  hint?: string;
  retryable: boolean;
  /** Raw message from the backend, if any. Useful for logs, not for the user. */
  message?: string;
}

export interface FileView {
  phase: FilePhase;
  /** The active step of the four-step progress. */
  step: FileStep;
  label: string;
  /** For example "180 of 250 chunks". */
  detail?: string;
  /** Progress of the active step, 0 to 100. Undefined means unknown: show an indeterminate bar. */
  percent?: number;
  /** The original file can be viewed. Separate from chat, because indexing takes time. */
  canPreview: boolean;
  canChat: boolean;
  /** Nothing has progressed for a while. */
  stalled: boolean;
  failure?: FileFailure;
  /** Polling can stop. */
  settled: boolean;
}

const DEFAULTS: FileView = {
  phase: "processing",
  step: "read",
  label: "Processing…",
  canPreview: true,
  canChat: false,
  stalled: false,
  settled: false,
};

const view = (partial: Partial<FileView>): FileView => ({
  ...DEFAULTS,
  ...partial,
});

const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

function isStalled(
  processing: FileProcessingDto | null | undefined,
  now: number,
) {
  const last = processing?.lastProgressAt ?? processing?.stageStartedAt;
  if (!last) return false;
  const time = Date.parse(last);
  return Number.isFinite(time) && now - time > STALLED_AFTER_MS;
}

function processingView(
  processing: FileProcessingDto | null | undefined,
  now: number,
): FileView {
  const stage: StageConfig | undefined = STAGES.find(
    (s) => s.id === processing?.stage,
  );
  const stalled = isStalled(processing, now);

  // No stage, or a stage this UI doesn't know yet: stay generic instead of breaking.
  if (!processing || !stage) return view({ stalled });

  // Progress inside the current stage, from `percent` or from done/total.
  const raw =
    typeof processing.percent === "number"
      ? processing.percent
      : processing.total
        ? ((processing.done ?? 0) / processing.total) * 100
        : undefined;

  // Spread the step's bar across all of its stages so it never jumps backwards.
  let percent: number | undefined;
  if (raw !== undefined) {
    const inStep = STAGES.filter((s) => s.step === stage.step);
    const stepTotal = inStep.reduce((sum, s) => sum + s.weight, 0);
    const before = inStep
      .slice(0, inStep.indexOf(stage))
      .reduce((sum, s) => sum + s.weight, 0);
    percent = Math.round(
      ((before + (stage.weight * clampPercent(raw)) / 100) / stepTotal) * 100,
    );
  }

  const detail =
    typeof processing.done === "number" && typeof processing.total === "number"
      ? `${processing.done} of ${processing.total}${stage.unit ? ` ${stage.unit}` : ""}`
      : undefined;

  return view({
    step: stage.step,
    label: stage.label,
    detail,
    percent,
    stalled,
  });
}

/**
 * Turns "what the backend says" plus "what the browser knows about the upload"
 * into the one object the UI renders. The browser's upload state wins while it exists.
 * `now` should be server-corrected time if you have it, because a wrong user clock
 * would make files look stalled.
 */
export function deriveFileView(
  input: { server?: FileStatusDto | null; upload?: ClientUpload | null },
  now: number = Date.now(),
): FileView {
  const { server, upload } = input;

  if (upload?.state === "uploading") {
    return view({
      phase: "uploading",
      step: "upload",
      label: "Uploading",
      percent: upload.percent,
      canPreview: false,
    });
  }

  if (upload) {
    const config =
      CLIENT_FAILURES[
        upload.state === "interrupted" ? "UPLOAD_INTERRUPTED" : "UPLOAD_FAILED"
      ];
    return view({
      phase: "failed",
      step: "upload",
      label: "Failed",
      canPreview: false,
      settled: true,
      failure: {
        title: config.title,
        hint: config.hint,
        retryable: config.retryable,
      },
    });
  }

  if (!server) {
    return view({ label: "Checking status…", canPreview: false });
  }

  switch (server.status) {
    case FILE_STATUS.ready:
      return view({
        phase: "ready",
        step: "ready",
        label: "Ready",
        percent: 100,
        canChat: true,
        settled: true,
      });

    case FILE_STATUS.failed: {
      const config =
        (server.error?.code && FAILURES[server.error.code]) || FAILURE_FALLBACK;
      const failedStage = STAGES.find((s) => s.id === server.processing?.stage);
      return view({
        phase: "failed",
        step: failedStage?.step ?? "read",
        label: "Failed",
        settled: true,
        failure: {
          title: config.title,
          hint: config.hint,
          retryable: server.error?.retryable ?? config.retryable,
          message: server.error?.message,
        },
      });
    }

    case FILE_STATUS.pending:
      return view({ step: "read", label: "Queued" });

    case FILE_STATUS.processing:
      return processingView(server.processing, now);

    default:
      // A status we have never heard of: generic, never an error.
      return view({});
  }
}

/** How long to wait before asking again. 0 means stop polling. */
export function pollIntervalMs(
  fileView: FileView,
  watchedForMs: number,
): number {
  if (fileView.settled) return 0;
  if (watchedForMs < POLL.fastUntilMs) return POLL.fastMs;
  if (watchedForMs < POLL.mediumUntilMs) return POLL.mediumMs;
  return POLL.slowMs;
}
