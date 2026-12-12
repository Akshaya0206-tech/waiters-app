import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { localName, useLanguage } from '@/i18n';
import type { DemoSession, Waiter } from '@/types';
import { persistConfig } from './persistence';

interface AuthState {
  waiters: Waiter[];
  session: DemoSession | null;
  setWaiters: (waiters: Waiter[]) => void;
  setSession: (session: DemoSession | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      waiters: [],
      session: null,
      setWaiters: (waiters) => set({ waiters }),
      setSession: (session) => set({ session }),
    }),
    persistConfig('session', (state: AuthState) => ({ session: state.session })),
  ),
);

export const useCurrentWaiter = (): Waiter | undefined =>
  useAuthStore((state) => state.waiters.find((waiter) => waiter.id === state.session?.waiterId));

export function useWaiterName(waiterId: string): string {
  useLanguage();
  const waiter = useAuthStore((state) => state.waiters.find((candidate) => candidate.id === waiterId));
  return waiter ? localName(waiter) : '–';
}
