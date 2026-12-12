import { create } from 'zustand';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  tone: ToastTone;
  text: string;
}

interface ToastState {
  toast: ToastMessage | null;
  show: (text: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (text, tone = 'success') => set({ toast: { id: nextId++, text, tone } }),
  dismiss: (id) => set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));

export const showToast = (text: string, tone?: ToastTone) => useToastStore.getState().show(text, tone);
