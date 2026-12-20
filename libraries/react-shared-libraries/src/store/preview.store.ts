import { create } from "zustand";
import type { Locator } from "@docgpt/react/helpers/chat/message.types";

interface PreviewState {
  open: boolean;
  fileId: string | null;
  /** Where the viewer should scroll to and highlight. */
  locator: Locator | null;
  openFile: (fileId: string) => void;
  /** Called when a citation is clicked, so the chat never imports the previewer. */
  openLocator: (fileId: string, locator: Locator) => void;
  close: () => void;
}

export const usePreviewStore = create<PreviewState>()((set) => ({
  open: false,
  fileId: null,
  locator: null,
  openFile: (fileId) => set({ open: true, fileId, locator: null }),
  openLocator: (fileId, locator) => set({ open: true, fileId, locator }),
  close: () => set({ open: false }),
}));
