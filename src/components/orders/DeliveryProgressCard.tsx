import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { ProgressBar } from '@/components/common/ProgressBar';
import type { OrderSummary } from '@/features/orders/orderLogic';
import { useT } from '@/i18n';
import { spacing } from '@/theme/tokens';

export function DeliveryProgressCard({ summary }: { summary: OrderSummary }) {
  const t = useT();
  return (
    <Card tone="navy" style={styles.card}>
      <View style={styles.row}>
        <View
          style={styles.count}
          accessible
          accessibilityLabel={t('{served} of {total} items served', {
            served: summary.servedQty,
            total: summary.activeQty,
          })}>
          <AppText variant="amount" color="textOnPrimary">
            {summary.servedQty} / {summary.activeQty}
          </AppText>
          <AppText variant="caption" color="textOnPrimaryMuted">
            {t('items served')}
          </AppText>
        </View>
        <AppText variant="section" color="textOnPrimary">
          {Math.round(summary.progress * 100)}%
        </AppText>
      </View>
      <ProgressBar progress={summary.progress} color="progressOnPrimary" track="trackOnPrimary" height={8} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
});
