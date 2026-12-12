import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, sizes, spacing, type ColorName } from '@/theme/tokens';
import { AppText } from './AppText';
import type { LucideIcon } from './icons';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  tone?: 'default' | 'danger';
  size?: 'regular' | 'compact';
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

interface BaseProps extends ButtonProps {
  foreground: ColorName;
  surface: ViewStyle;
}

function BaseButton({
  label,
  onPress,
  icon: Icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  size = 'regular',
  foreground,
  surface,
  style,
  accessibilityHint,
}: BaseProps) {
  const color: ColorName = disabled ? 'disabledText' : foreground;
  const content = [
    Icon ? <Icon key="icon" size={18} color={colors[color]} strokeWidth={2.25} /> : null,
    <AppText
      key="label"
      variant={size === 'compact' ? 'label' : 'button'}
      weight="bold"
      color={color}
      align="center"
      numberOfLines={2}
      style={styles.label}>
      {label}
    </AppText>,
  ];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        size === 'compact' && styles.compact,
        surface,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors[foreground]} />
      ) : (
        <View style={styles.content}>{iconPosition === 'left' ? content : content.reverse()}</View>
      )}
    </Pressable>
  );
}

export function PrimaryButton({ tone = 'default', ...props }: ButtonProps) {
  return <BaseButton {...props} foreground="textOnPrimary" surface={tone === 'danger' ? styles.danger : styles.primary} />;
}

export function SecondaryButton({ tone = 'default', ...props }: ButtonProps) {
  return <BaseButton {...props} foreground={tone === 'danger' ? 'error' : 'primary'} surface={styles.secondary} />;
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.button,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  compact: { minHeight: sizes.touch, paddingHorizontal: spacing.sm },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  danger: { backgroundColor: colors.error, borderColor: colors.error },
  secondary: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  disabled: { backgroundColor: colors.disabledBackground, borderColor: colors.disabledBackground },
  pressed: { opacity: 0.82 },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  label: { flexShrink: 1 },
});
