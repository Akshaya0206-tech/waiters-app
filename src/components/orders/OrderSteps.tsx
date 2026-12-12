import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Check } from '@/components/common/icons';
import { useT } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';

const steps = ['Order', 'Serve', 'Bill', 'Pay'] as const;
export type OrderStep = (typeof steps)[number];

/** Where an order is on its way from the menu to payment. */
export function OrderSteps({ current }: { current: OrderStep }) {
  const t = useT();
  const currentIndex = steps.indexOf(current);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t('Step {step} of {total}: {name}', {
        step: currentIndex + 1,
        total: steps.length,
        name: t(current),
      })}>
      {steps.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <View key={step} style={[styles.step, index > 0 && styles.grow]}>
            {index > 0 && <View style={[styles.line, (done || active) && styles.lineDone]} />}
            <View style={[styles.dot, done && styles.dotDone, active && styles.dotActive]}>
              {done ? (
                <Check size={12} color={colors.textOnPrimary} strokeWidth={3.5} />
              ) : (
                <AppText variant="micro" color={active ? 'textOnPrimary' : 'textSecondary'} maxFontSizeMultiplier={1}>
                  {index + 1}
                </AppText>
              )}
            </View>
            <AppText
              variant="micro"
              weight={active ? 'bold' : 'medium'}
              color={active ? 'primary' : 'textSecondary'}
              maxFontSizeMultiplier={1.1}>
              {t(step)}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  grow: { flexGrow: 1 },
  line: { flex: 1, minWidth: 6, height: 2, borderRadius: radius.pill, backgroundColor: colors.border },
  lineDone: { backgroundColor: colors.success },
  dot: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.border,
  },
  dotDone: { backgroundColor: colors.success },
  dotActive: { backgroundColor: colors.primary },
});
