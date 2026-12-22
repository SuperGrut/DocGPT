import type { ChatFile } from "@docgpt/react/helpers/chat/types";
import { getPreviewKind } from "@docgpt/react/helpers/files/preview.kind";

/**
 * Where to read a file from, and how to show it. Today the address is a mock file in /public/mock.
 * Later this asks the backend for a short-lived signed URL (of the PDF conversion for Word and
 * PowerPoint files), with the same return shape.
 */
export function useFilePreview(file: ChatFile) {
  const kind = getPreviewKind(file.ext);
  const url =
    kind === "pdf"
      ? "/mock/sample.pdf"
      : kind === "text"
        ? "/mock/sample.txt"
        : null;
  return { kind, url, isLoading: false };
}
