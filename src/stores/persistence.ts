import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type PersistOptions } from 'zustand/middleware';

/** Bump when the shape of saved data changes, and add a step to `migrate`. */
export const STORAGE_VERSION = 1;
/** Not shown anywhere. Changing it would orphan data already saved on devices. */
const PREFIX = 'qazeen:';

const hydrationErrors = new Map<string, unknown>();

/**
 * Shared persistence settings. Hydration is started by `bootstrapApp`, so the
 * UI never renders, or overwrites, data that has not been loaded yet.
 */
export function persistConfig<State, Saved>(
  name: string,
  partialize: (state: State) => Saved,
): PersistOptions<State, Saved> {
  const key = `${PREFIX}${name}`;
  return {
    name: key,
    version: STORAGE_VERSION,
    storage: createJSONStorage<Saved>(() => AsyncStorage),
    partialize,
    skipHydration: true,
    migrate: (_saved, version) => {
      throw new Error(`Saved data for "${name}" uses unsupported version ${version}`);
    },
    onRehydrateStorage: () => {
      hydrationErrors.delete(key);
      return (_state, error) => {
        if (error) hydrationErrors.set(key, error);
      };
    },
  };
}

export function assertHydrated() {
  const [failure] = hydrationErrors.values();
  if (failure) throw failure;
}

/** Deletes everything the app saved. Other keys are left alone. */
export async function clearSavedData() {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((key) => key.startsWith(PREFIX)));
}
