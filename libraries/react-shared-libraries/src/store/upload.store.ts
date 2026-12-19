import { create } from 'zustand';
import type { ClientUpload } from '@docgpt/react/helpers/files/file.status';

interface UploadState {
  /** Browser-side upload state by file id. Removed once the server takes over. */
  uploads: Record<string, ClientUpload>;
  setUpload: (fileId: string, upload: ClientUpload) => void;
  clearUpload: (fileId: string) => void;
}

// The real upload logic (progress, cancel handle) comes with the data layer.
export const useUploadStore = create<UploadState>()((set) => ({
  uploads: {},
  setUpload: (fileId, upload) => set((s) => ({ uploads: { ...s.uploads, [fileId]: upload } })),
  clearUpload: (fileId) =>
    set((s) => {
      const { [fileId]: _removed, ...rest } = s.uploads;
      return { uploads: rest };
    }),
}));