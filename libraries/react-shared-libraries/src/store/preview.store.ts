import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locator } from "@docgpt/react/helpers/chat/message.types";

export const PREVIEW_MIN_WIDTH = 320;
export const PREVIEW_MAX_WIDTH = 900;
export const PREVIEW_DEFAULT_WIDTH = 520;
/** At and above this width the preview sits beside the chat. Below it, it slides over the chat. */
export const PREVIEW_WIDE_QUERY = "(min-width: 1100px)";

const isWide = () => window.matchMedia(PREVIEW_WIDE_QUERY).matches;

interface PreviewState {
  /** Wide screens: the user hid the panel. Remembered. */
  collapsed: boolean;
  /** Narrow screens: the slide-over is open. Not remembered. */
  overlayOpen: boolean;
  /** Remembered. */
  width: number;
  fileId: string | null;
  /** Where the viewer should scroll to. Set when a citation is clicked. */
  locator: Locator | null;
  /** The cited passage, for highlighting. */
  snippet: string | null;
  /** Changes on every citation click, so clicking the same citation twice scrolls twice. */
  locatorNonce: number;
  show: () => void;
  hide: () => void;
  toggle: () => void;
  setWidth: (width: number) => void;
  /** Called when a chat opens, so a leftover target from another chat is dropped. */
  setFile: (fileId: string) => void;
  /** Called when a citation is clicked, so the chat never imports the previewer. */
  openLocator: (fileId: string, locator: Locator, snippet?: string) => void;
}

export const usePreviewStore = create<PreviewState>()(
  persist(
    (set) => ({
      collapsed: false,
      overlayOpen: false,
      width: PREVIEW_DEFAULT_WIDTH,
      fileId: null,
      locator: null,
      snippet: null,
      locatorNonce: 0,
      show: () => set(isWide() ? { collapsed: false } : { overlayOpen: true }),
      hide: () => set(isWide() ? { collapsed: true } : { overlayOpen: false }),
      toggle: () =>
        set((s) =>
          isWide()
            ? { collapsed: !s.collapsed }
            : { overlayOpen: !s.overlayOpen },
        ),
      setWidth: (width) => set({ width }),
      setFile: (fileId) =>
        set((s) =>
          s.fileId === fileId ? s : { fileId, locator: null, snippet: null },
        ),
      openLocator: (fileId, locator, snippet) =>
        set((s) => ({
          fileId,
          locator,
          snippet: snippet ?? null,
          locatorNonce: s.locatorNonce + 1,
          ...(isWide() ? { collapsed: false } : { overlayOpen: true }),
        })),
    }),
    {
      name: "docgpt-preview",
      partialize: (state) => ({
        collapsed: state.collapsed,
        width: state.width,
      }),
      // Loaded by PreviewPanel after mount, so the first render matches the server.
      skipHydration: true,
    },
  ),
);
