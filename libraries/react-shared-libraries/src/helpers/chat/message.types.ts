import type { JSONContent } from "@tiptap/react";

/** Where a citation points. Each file type understands one kind. */
export type Locator =
  | { type: "page"; page: number }
  | { type: "cells"; sheet: string; range: string }
  | { type: "lines"; from: number; to: number };

export interface Citation {
  id: string;
  /** The number shown in the text, as [1]. */
  index: number;
  fileId: string;
  /** The passage the answer is based on. */
  snippet: string;
  locator: Locator;
}

export type MessageStatus = "complete" | "streaming" | "error" | "stopped";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  /** Markdown. For your messages it is built from the composer's formatting. */
  content: string;
  /** The composer's document, so your own formatting (including underline) shows exactly as typed. */
  contentJson?: JSONContent;
  status: MessageStatus;
  /** ISO date. */
  createdAt: string;
  citations?: Citation[];
}
