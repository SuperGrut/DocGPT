export interface UploadOptions {
  signal: AbortSignal;
  /** 0 to 100 */
  onProgress: (percent: number) => void;
}

/**
 * MOCK: pretends to upload, with steady progress. A file whose name contains "fail" fails at the end,
 * so you can test the failure state.
 *
 * Real version: ask the backend for a presigned URL, PUT the file to it with XMLHttpRequest
 * (fetch can't report upload progress), then call /complete. The signature stays the same.
 */
export function uploadFile(
  file: File,
  { signal, onProgress }: UploadOptions,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const aborted = () => new DOMException("Upload cancelled", "AbortError");
    if (signal.aborted) {
      reject(aborted());
      return;
    }

    // Between 1.5 and 6 seconds, depending on the size.
    const duration = Math.min(Math.max(file.size / 1_000_000, 1.5), 6) * 1000;
    const startedAt = Date.now();

    const timer = window.setInterval(() => {
      const percent = Math.min(
        100,
        Math.round(((Date.now() - startedAt) / duration) * 100),
      );
      onProgress(percent);
      if (percent >= 100) {
        window.clearInterval(timer);
        if (/fail/i.test(file.name)) reject(new Error("Mock upload failure"));
        else resolve();
      }
    }, 100);

    signal.addEventListener(
      "abort",
      () => {
        window.clearInterval(timer);
        reject(aborted());
      },
      { once: true },
    );
  });
}
