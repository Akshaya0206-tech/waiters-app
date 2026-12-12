import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

export const verifyPin = (waiterId: string, pin: string) => services.auth.verifyPin(waiterId, pin);

export function startSession(waiterId: string) {
  useAuthStore.getState().setSession({ waiterId, startedAt: Date.now() });
}

/** Ends the session only. Orders and drafts stay on the device. */
export function logout() {
  useAuthStore.getState().setSession(null);
}
