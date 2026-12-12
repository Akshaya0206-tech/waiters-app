import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { Check } from '@/components/common/icons';
import { localName, useT } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';
import type { Waiter } from '@/types';

interface WaiterProfileCardProps {
  waiter: Waiter;
  selected: boolean;
  onPress: () => void;
}

export function WaiterProfileCard({ waiter, selected, onPress }: WaiterProfileCardProps) {
  const t = useT();
  const name = localName(waiter);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('{name}, staff ID {staffId}', { name, staffId: waiter.staffId })}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}>
      <Avatar name={name} size={64} selected={selected} />
      <View style={styles.text}>
        <AppText variant="cardTitle">{name}</AppText>
        <AppText variant="caption" color="textSecondary">
          {waiter.staffId}
        </AppText>
      </View>
      {selected && (
        <View style={styles.check}>
          <Check size={14} color={colors.textOnPrimary} strokeWidth={3} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '46%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary },
  pressed: { backgroundColor: colors.primarySoft },
  text: { alignItems: 'center', gap: 2 },
  check: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
