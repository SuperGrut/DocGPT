/**
 * Which files can be uploaded. PLACEHOLDER limit: the real limit should come from the user's plan.
 * A new file type is one new entry in UPLOAD_TYPES (and a viewer or conversion on the backend).
 */
export const MAX_UPLOAD_MB = 25;

export interface UploadType {
  ext: string;
  label: string;
}

export const UPLOAD_TYPES: ReadonlyArray<UploadType> = [
  { ext: "pdf", label: "PDF" },
  { ext: "doc", label: "Word" },
  { ext: "docx", label: "Word" },
  { ext: "xlsx", label: "Excel" },
  { ext: "ppt", label: "PowerPoint" },
  { ext: "pptx", label: "PowerPoint" },
  { ext: "txt", label: "Text" },
];

/** Value for the file input's `accept` attribute. */
export const ACCEPT = UPLOAD_TYPES.map((t) => `.${t.ext}`).join(",");

/** Human-readable list for messages. */
export const SUPPORTED_TEXT = "PDF, Word, Excel, PowerPoint and text files";

export function getFileExt(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns a message for the user when the file can't be uploaded, or null when it is fine. */
export function validateUpload(file: File): string | null {
  const ext = getFileExt(file.name);
  if (!UPLOAD_TYPES.some((t) => t.ext === ext)) {
    return `“${file.name}” isn't supported yet. You can upload ${SUPPORTED_TEXT}.`;
  }
  if (file.size === 0) return `“${file.name}” is empty.`;
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `“${file.name}” is ${formatFileSize(file.size)}. The limit is ${MAX_UPLOAD_MB} MB.`;
  }
  return null;
}
