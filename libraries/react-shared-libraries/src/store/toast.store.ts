import { create } from "zustand";

export type ToastTone = "neutral" | "success" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  tone?: ToastTone;
  action?: ToastAction;
  /** Milliseconds before it disappears. 0 keeps it until dismissed. */
  duration?: number;
}

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
  duration: number;
}

const MAX_TOASTS = 4;
let counter = 0;

interface ToastState {
  toasts: Toast[];
  show: (message: string, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  show: (message, options = {}) => {
    const tone = options.tone ?? "neutral";
    const id = `toast-${++counter}`;
    // Toasts with an action (e.g. Undo) or an error stay a bit longer.
    const duration =
      options.duration ?? (options.action || tone === "error" ? 6000 : 4000);
    set((state) => ({
      toasts: [
        ...state.toasts,
        { id, message, tone, action: options.action, duration },
      ].slice(-MAX_TOASTS),
    }));
    return id;
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/** Call from anywhere (event handlers, hooks): toast.success('Chat deleted', { action: { label: 'Undo', onClick } }) */
export const toast = {
  show: (message: string, options?: ToastOptions) =>
    useToastStore.getState().show(message, options),
  success: (message: string, options?: Omit<ToastOptions, "tone">) =>
    useToastStore.getState().show(message, { ...options, tone: "success" }),
  error: (message: string, options?: Omit<ToastOptions, "tone">) =>
    useToastStore.getState().show(message, { ...options, tone: "error" }),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
};
