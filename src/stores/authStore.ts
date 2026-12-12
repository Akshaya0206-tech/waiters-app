import { create } from 'zustand';
import { persist } from 'zustand/middleware';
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

export const useWaiterName = (waiterId: string): string =>
  useAuthStore((state) => state.waiters.find((waiter) => waiter.id === waiterId)?.name ?? 'Unknown');
