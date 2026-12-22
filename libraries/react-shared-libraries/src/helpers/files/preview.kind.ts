/** How a file is shown in the preview panel. Several file types can share one kind. */
export type PreviewKind = "pdf" | "text" | "sheet";

// One line per extension. Word and PowerPoint files are converted to PDF on the server,
// so they use the PDF viewer.
const KINDS: Record<string, PreviewKind> = {
  pdf: "pdf",
  doc: "pdf",
  docx: "pdf",
  ppt: "pdf",
  pptx: "pdf",
  txt: "text",
  md: "text",
  csv: "text", // move to 'sheet' when the spreadsheet viewer exists
  xls: "sheet",
  xlsx: "sheet",
};

export function getPreviewKind(ext: string): PreviewKind | null {
  return KINDS[ext.toLowerCase()] ?? null;
}
