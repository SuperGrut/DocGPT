import { create } from "zustand";
import type { ClientUpload } from "@docgpt/react/helpers/files/file.status";
import { uploadFile } from "@docgpt/react/helpers/files/upload.client";
import { useMockChatStore } from "@docgpt/react/store/chat.store";

// Kept outside the store state: a File and an AbortController are not plain data.
const sources = new Map<string, File>();
const controllers = new Map<string, AbortController>();

interface UploadState {
  /** Browser-side upload state by file id. Removed once the server takes over. */
  uploads: Record<string, ClientUpload>;
  setUpload: (fileId: string, upload: ClientUpload) => void;
  clearUpload: (fileId: string) => void;
  startUpload: (fileId: string, file: File) => void;
  /** Stops the upload. The caller removes the chat. */
  cancelUpload: (fileId: string) => void;
  retryUpload: (fileId: string) => void;
}

export const useUploadStore = create<UploadState>()((set, get) => {
  const remove = (fileId: string) =>
    set((s) => {
      const { [fileId]: _removed, ...rest } = s.uploads;
      return { uploads: rest };
    });

  return {
    uploads: {},

    setUpload: (fileId, upload) =>
      set((s) => ({ uploads: { ...s.uploads, [fileId]: upload } })),

    clearUpload: remove,

    startUpload: (fileId, file) => {
      if (controllers.has(fileId)) return;
      const controller = new AbortController();
      controllers.set(fileId, controller);
      sources.set(fileId, file);
      set((s) => ({
        uploads: { ...s.uploads, [fileId]: { state: "uploading", percent: 0 } },
      }));

      uploadFile(file, {
        signal: controller.signal,
        onProgress: (percent) =>
          set((s) =>
            s.uploads[fileId]?.state === "uploading"
              ? {
                  uploads: {
                    ...s.uploads,
                    [fileId]: { state: "uploading", percent },
                  },
                }
              : s,
          ),
      })
        .then(() => {
          controllers.delete(fileId);
          sources.delete(fileId);
          remove(fileId);
          // Real version: the backend has the file after /complete, and its status takes over from here.
          useMockChatStore.getState().markUploaded(fileId);
        })
        .catch((error: unknown) => {
          controllers.delete(fileId);
          if ((error as { name?: string }).name === "AbortError") return;
          set((s) => ({
            uploads: { ...s.uploads, [fileId]: { state: "failed" } },
          }));
        });
    },

    cancelUpload: (fileId) => {
      controllers.get(fileId)?.abort();
      controllers.delete(fileId);
      sources.delete(fileId);
      remove(fileId);
    },

    retryUpload: (fileId) => {
      const file = sources.get(fileId);
      if (!file) {
        // The page was reloaded, so the file is gone. The user has to pick it again.
        get().setUpload(fileId, { state: "interrupted" });
        return;
      }
      get().startUpload(fileId, file);
    },
  };
});
