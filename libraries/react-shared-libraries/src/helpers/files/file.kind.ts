export type FileTone = "danger" | "brand" | "success" | "warning" | "neutral";

export interface FileKind {
  label: string;
  tone: FileTone;
}

// One line per supported extension. A new file type is one new entry.
const KINDS: Record<string, FileKind> = {
  pdf: { label: "PDF", tone: "danger" },
  doc: { label: "DOC", tone: "brand" },
  docx: { label: "DOC", tone: "brand" },
  xls: { label: "XLS", tone: "success" },
  xlsx: { label: "XLS", tone: "success" },
  csv: { label: "CSV", tone: "success" },
  ppt: { label: "PPT", tone: "warning" },
  pptx: { label: "PPT", tone: "warning" },
  txt: { label: "TXT", tone: "neutral" },
  md: { label: "MD", tone: "neutral" },
};

export function getFileKind(ext: string): FileKind {
  return (
    KINDS[ext.toLowerCase()] ?? {
      label: ext.slice(0, 3).toUpperCase() || "FILE",
      tone: "neutral",
    }
  );
}
