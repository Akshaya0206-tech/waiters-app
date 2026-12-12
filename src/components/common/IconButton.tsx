import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, sizes } from '@/theme/tokens';
import { AppText } from './AppText';
import type { LucideIcon } from './icons';

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  badge?: number;
  variant?: 'plain' | 'soft';
  active?: boolean;
  disabled?: boolean;
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  badge = 0,
  variant = 'plain',
  active = false,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'soft' && styles.soft,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Icon size={22} color={active || variant === 'soft' ? colors.primary : colors.textSecondary} strokeWidth={2} />
      {badge > 0 && (
        <View style={styles.badge}>
          <AppText variant="micro" color="textOnPrimary" maxFontSizeMultiplier={1}>
            {badge > 99 ? '99+' : badge}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soft: { backgroundColor: colors.primarySoft },
  pressed: { backgroundColor: colors.border },
  disabled: { opacity: 0.35 },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
