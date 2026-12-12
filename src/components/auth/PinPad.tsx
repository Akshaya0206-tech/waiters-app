import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { AppText } from '@/components/common/AppText';
import { Delete } from '@/components/common/icons';
import { useT } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export const PIN_LENGTH = 4;
export type PinStatus = 'idle' | 'checking' | 'error' | 'success';

interface PinPadProps {
  value: string;
  status: PinStatus;
  onChange: (value: string) => void;
}

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'back'],
];

/** Masked indicators plus a numeric keypad. The parent verifies the PIN. */
export function PinPad({ value, status, onChange }: PinPadProps) {
  const t = useT();
  const shake = useSharedValue(0);
  const locked = status === 'checking' || status === 'success';

  useEffect(() => {
    if (status !== 'error') return;
    const step = (to: number) => withTiming(to, { duration: 55 });
    shake.set(withSequence(step(-10), step(10), step(-7), step(7), step(0)));
  }, [shake, status]);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const press = (key: string) => {
    if (locked) return;
    haptics.tap();
    if (key === 'back') onChange(value.slice(0, -1));
    else if (value.length < PIN_LENGTH) onChange(value + key);
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.dots, shakeStyle]}
        accessible
        accessibilityLabel={t('{count} of {total} digits entered', { count: value.length, total: PIN_LENGTH })}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index < value.length && styles.dotFilled,
              status === 'error' && styles.dotError,
              status === 'success' && styles.dotSuccess,
            ]}
          />
        ))}
      </Animated.View>
      <View style={styles.keys}>
        {ROWS.map((row) => (
          <View key={row.join()} style={styles.row}>
            {row.map((key) =>
              key === '' ? (
                <View key="spacer" style={styles.spacer} />
              ) : (
                <Pressable
                  key={key}
                  onPress={() => press(key)}
                  disabled={locked}
                  accessibilityRole="button"
                  accessibilityLabel={key === 'back' ? t('Delete digit') : key}
                  style={({ pressed }) => [styles.key, key === 'back' && styles.backKey, pressed && styles.pressed]}>
                  {key === 'back' ? (
                    <Delete size={24} color={colors.primary} />
                  ) : (
                    <AppText variant="amount" weight="semibold" color="primary" maxFontSizeMultiplier={1.1}>
                      {key}
                    </AppText>
                  )}
                </Pressable>
              ),
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xl, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 20, paddingTop: spacing.xs },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: colors.borderStrong },
  dotFilled: { backgroundColor: colors.primary, borderColor: colors.primary },
  dotError: { borderColor: colors.error },
  dotSuccess: { backgroundColor: colors.success, borderColor: colors.success },
  keys: { width: '100%', maxWidth: 340, gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  spacer: { flex: 1 },
  key: {
    flex: 1,
    height: 60,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backKey: { backgroundColor: 'transparent', borderColor: 'transparent' },
  pressed: { backgroundColor: colors.primarySoft },
});
