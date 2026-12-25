import { useMemo } from "react";
import type { ChatFile } from "@docgpt/react/helpers/chat/types";
import { useChatList } from "@docgpt/react/hooks/use.chat.list";

/**
 * Files you've uploaded before, newest first. Today they are taken from your chats.
 * Later this reads a documents endpoint, with the same return shape.
 */
export function useRecentFiles(limit = 8) {
  const { chats, isLoading } = useChatList();

  const files = useMemo(() => {
    const seen = new Set<string>();
    const result: ChatFile[] = [];
    const newestFirst = [...chats].sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    );
    for (const chat of newestFirst) {
      for (const file of chat.files) {
        if (seen.has(file.id)) continue;
        seen.add(file.id);
        result.push(file);
      }
    }
    return result.slice(0, limit);
  }, [chats, limit]);

  return { files, isLoading };
}
