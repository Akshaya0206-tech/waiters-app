import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { usePreferencesStore } from '@/stores/preferencesStore';

function run(effect: () => Promise<void>) {
  if (Platform.OS === 'web' || !usePreferencesStore.getState().haptics) return;
  // Some devices have no vibrator. Missing feedback must never break an action.
  effect().catch(() => undefined);
}

export const haptics = {
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  select: () => run(() => Haptics.selectionAsync()),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
