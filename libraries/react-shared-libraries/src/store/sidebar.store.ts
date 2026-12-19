import { create } from "zustand";

interface SidebarState {
  search: string;
  renamingChatId: string | null;
  setSearch: (value: string) => void;
  startRename: (chatId: string) => void;
  stopRename: () => void;
}

export const useSidebarStore = create<SidebarState>()((set) => ({
  search: "",
  renamingChatId: null,
  setSearch: (search) => set({ search }),
  startRename: (chatId) => set({ renamingChatId: chatId }),
  stopRename: () => set({ renamingChatId: null }),
}));
