import type { FileStatusDto } from "@docgpt/react/helpers/files/file.status";

export interface ChatFile {
  id: string;
  name: string;
  /** Lowercase extension without the dot, e.g. "pdf". */
  ext: string;
  status?: FileStatusDto | null;
}

/** pending = the file name is shown until the backend generates a title. user = renamed, never overwritten. */
export type TitleSource = "pending" | "auto" | "user";

export interface ChatSummary {
  id: string;
  title: string;
  titleSource: TitleSource;
  /** ISO date string. */
  updatedAt: string;
  pinned?: boolean;
  /** One file today. An array so a chat can hold several later. The first one is shown in lists. */
  files: ChatFile[];
}

export interface CurrentUser {
  name: string;
  email: string;
  avatarUrl?: string | null;
  plan: { name: string };
}
