import {
  NO_MESSAGES,
  useMockMessageStore,
} from "@docgpt/react/store/message.store";

/**
 * The chat panel's only source of messages. Today it reads a mock store.
 * Later this becomes SWR plus a streaming connection, with the same return shape.
 */
export function useChatMessages(chatId: string) {
  const messages = useMockMessageStore((s) => s.byChat[chatId] ?? NO_MESSAGES);
  const send = useMockMessageStore((s) => s.send);
  const stop = useMockMessageStore((s) => s.stop);
  const isStreaming = messages[messages.length - 1]?.status === "streaming";
  return { messages, isStreaming, send, stop };
}
