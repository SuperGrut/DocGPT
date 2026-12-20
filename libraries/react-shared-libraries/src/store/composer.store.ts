import { create } from "zustand";
import type { JSONContent } from "@tiptap/react";

interface ComposerState {
  /** Unsent text by chat id, so switching chats doesn't lose what you typed. Kept in memory only. */
  drafts: Record<string, JSONContent>;
  setDraft: (chatId: string, doc: JSONContent | null) => void;
}

export const useComposerStore = create<ComposerState>()((set) => ({
  drafts: {},
  setDraft: (chatId, doc) =>
    set((state) => {
      const { [chatId]: _removed, ...rest } = state.drafts;
      return { drafts: doc ? { ...rest, [chatId]: doc } : rest };
    }),
}));
