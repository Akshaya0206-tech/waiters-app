import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore, type ToastTone } from '@/stores/toastStore';
import { colors, motion, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { CircleAlert, CircleCheck, Info, type LucideIcon } from './icons';

const tones: Record<ToastTone, { icon: LucideIcon; color: string; duration: number }> = {
  success: { icon: CircleCheck, color: colors.progressOnPrimary, duration: 2000 },
  info: { icon: Info, color: colors.textOnPrimaryMuted, duration: 2800 },
  error: { icon: CircleAlert, color: '#FFB59A', duration: 4000 },
};

/** Shown at the top so it never covers the sticky action bars. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toast = useToastStore((state) => state.toast);
  const dismiss = useToastStore((state) => state.dismiss);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismiss(toast.id), tones[toast.tone].duration);
    return () => clearTimeout(timer);
  }, [dismiss, toast]);

  if (!toast) return null;
  const { icon: Icon, color } = tones[toast.tone];

  return (
    <View style={[styles.host, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
      <Animated.View
        key={toast.id}
        entering={FadeInUp.duration(motion.base)}
        exiting={FadeOutUp.duration(motion.fast)}
        style={styles.toast}>
        <Pressable
          onPress={() => dismiss(toast.id)}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          accessibilityLabel={toast.text}
          style={styles.content}>
          <Icon size={20} color={color} />
          <AppText variant="label" color="textOnPrimary" style={styles.text}>
            {toast.text}
          </AppText>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: spacing.lg, right: spacing.lg, alignItems: 'center' },
  toast: {
    width: '100%',
    maxWidth: 480,
    borderRadius: radius.md,
    backgroundColor: colors.primaryDark,
    elevation: 6,
    boxShadow: '0 6px 16px rgba(16,37,58,0.22)',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, padding: spacing.md },
  text: { flex: 1 },
});
