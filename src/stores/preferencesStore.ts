import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Preferences } from '@/types';
import { persistConfig } from './persistence';

interface PreferencesState extends Preferences {
  setPreference: <Key extends keyof Preferences>(key: Key, value: Preferences[Key]) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      haptics: true,
      largeText: false,
      setPreference: (key, value) => set({ [key]: value } as Pick<Preferences, typeof key>),
    }),
    persistConfig('preferences', ({ haptics, largeText }: PreferencesState): Preferences => ({ haptics, largeText })),
  ),
);
