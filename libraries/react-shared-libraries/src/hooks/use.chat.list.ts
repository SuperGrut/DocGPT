import { useIsMounted } from "@docgpt/react/hooks/use.is.mounted";
import { useMockChatStore } from "@docgpt/react/store/chat.store";

/**
 * The sidebar's only source of chat data. Today it reads a mock store.
 * Later this becomes an SWR hook with the same return shape, and nothing else changes.
 */
export function useChatList() {
  const mounted = useIsMounted();
  const chats = useMockChatStore((s) => s.chats);
  const rename = useMockChatStore((s) => s.rename);
  const remove = useMockChatStore((s) => s.remove);
  const restore = useMockChatStore((s) => s.restore);
  return { chats, isLoading: !mounted, rename, remove, restore };
}
