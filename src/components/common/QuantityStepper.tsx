import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useT } from '@/i18n';
import { colors, motion, radius, sizes } from '@/theme/tokens';
import { AppText } from './AppText';
import { Minus, Plus } from './icons';

interface QuantityStepperProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  /** Names what is being counted, for screen readers. */
  label: string;
  canDecrement?: boolean;
  canIncrement?: boolean;
  /** Shown instead of the plain value, for example "2/3". */
  display?: string;
}

export function QuantityStepper({
  value,
  onDecrement,
  onIncrement,
  label,
  canDecrement = true,
  canIncrement = true,
  display,
}: QuantityStepperProps) {
  const t = useT();
  const scale = useSharedValue(1);
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    scale.set(withSequence(withTiming(1.22, { duration: 80 }), withTiming(1, { duration: motion.fast })));
  }, [scale, value]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View style={styles.container}>
      <StepButton icon={Minus} label={t('Decrease {label}', { label })} onPress={onDecrement} disabled={!canDecrement} />
      <Animated.View style={[styles.value, animatedStyle]}>
        <AppText
          variant="cardTitle"
          color="primary"
          align="center"
          accessibilityLabel={`${label}: ${display ?? value}`}
          maxFontSizeMultiplier={1.1}>
          {display ?? value}
        </AppText>
      </Animated.View>
      <StepButton icon={Plus} label={t('Increase {label}', { label })} onPress={onIncrement} disabled={!canIncrement} />
    </View>
  );
}

interface StepButtonProps {
  icon: typeof Minus;
  label: string;
  onPress: () => void;
  disabled: boolean;
}

function StepButton({ icon: Icon, label, onPress, disabled }: StepButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Icon size={20} color={disabled ? colors.borderStrong : colors.primary} strokeWidth={2.5} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  button: { width: sizes.stepper, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.primarySoft },
  value: { minWidth: 26, alignItems: 'center' },
});
