import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomBar } from '@/components/common/BottomBar';
import { PrimaryButton } from '@/components/common/Button';
import { ArrowRight } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { plural, useT } from '@/i18n';
import { spacing } from '@/theme/tokens';
import type { Paise } from '@/types';

interface CartSummaryBarProps {
  quantity: number;
  totalPaise: Paise;
  onReview: () => void;
}

export function CartSummaryBar({ quantity, totalPaise, onReview }: CartSummaryBarProps) {
  const t = useT();
  return (
    <BottomBar>
      <View style={styles.row}>
        <View style={styles.summary} accessibilityLiveRegion="polite">
          <MoneyText paise={totalPaise} variant="amount" />
          <AppText variant="caption" color="textSecondary">
            {quantity === 0 ? t('No items yet') : t('{items} · Estimated', { items: plural(quantity, 'item') })}
          </AppText>
        </View>
        <PrimaryButton
          label={t('Review Order')}
          icon={ArrowRight}
          iconPosition="right"
          disabled={quantity === 0}
          onPress={onReview}
          style={styles.button}
        />
      </View>
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summary: { flex: 1 },
  button: { flex: 1.35 },
});
