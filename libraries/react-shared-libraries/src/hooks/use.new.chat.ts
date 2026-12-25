import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { getFileExt } from "@docgpt/react/helpers/files/upload.config";
import { useMockChatStore } from "@docgpt/react/store/chat.store";
import { useUploadStore } from "@docgpt/react/store/upload.store";

/**
 * Starting a chat, from a new file or from a file you already uploaded. Today this uses the mock
 * stores. Later it calls the backend, with the same return shape.
 */
export function useNewChat() {
  const router = useRouter();

  const startWithUpload = useCallback(
    (file: File) => {
      const { chatId, fileId } = useMockChatStore
        .getState()
        .createChatForUpload({ name: file.name, ext: getFileExt(file.name) });
      // The upload keeps running while you look at the chat.
      useUploadStore.getState().startUpload(fileId, file);
      router.push(`/chat/${chatId}`);
    },
    [router],
  );

  const startWithExisting = useCallback(
    (fileId: string) => {
      const chatId = useMockChatStore.getState().createChatForFile(fileId);
      if (chatId) router.push(`/chat/${chatId}`);
    },
    [router],
  );

  return { startWithUpload, startWithExisting };
}
