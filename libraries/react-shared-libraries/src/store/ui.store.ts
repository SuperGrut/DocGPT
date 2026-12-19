import { create } from "zustand";
import { persist } from "zustand/middleware";

const DESKTOP_QUERY = "(min-width: 900px)";
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

interface UiState {
  /** Desktop: the user hid the sidebar. Remembered. */
  sidebarCollapsed: boolean;
  /** Mobile: the drawer is open. Not remembered. */
  mobileNavOpen: boolean;
  /** Opens or closes the sidebar, whichever kind of screen this is. */
  toggleSidebar: () => void;
  openSidebar: () => void;
  closeMobileNav: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      toggleSidebar: () =>
        set((s) =>
          isDesktop()
            ? { sidebarCollapsed: !s.sidebarCollapsed }
            : { mobileNavOpen: !s.mobileNavOpen },
        ),
      openSidebar: () =>
        set(
          isDesktop() ? { sidebarCollapsed: false } : { mobileNavOpen: true },
        ),
      closeMobileNav: () => set({ mobileNavOpen: false }),
    }),
    {
      name: "docgpt-ui",
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
      // Loaded in AppShell after mount, so the first render matches the server.
      skipHydration: true,
    },
  ),
);
