import type { ChatSummary } from "@docgpt/react/helpers/chat/types";

/** Until the backend generates a title, the file name stands in for it. */
export function getChatTitle(chat: ChatSummary): string {
  return chat.titleSource === "pending"
    ? (chat.files[0]?.name ?? chat.title)
    : chat.title;
}
