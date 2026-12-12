import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { ProgressBar } from '@/components/common/ProgressBar';
import type { OrderSummary } from '@/features/orders/orderLogic';
import { spacing } from '@/theme/tokens';

export function DeliveryProgressCard({ summary }: { summary: OrderSummary }) {
  return (
    <Card tone="navy" style={styles.card}>
      <View style={styles.row}>
        <View
          style={styles.count}
          accessible
          accessibilityLabel={`${summary.servedQty} of ${summary.activeQty} items served`}>
          <AppText variant="amount" color="textOnPrimary">
            {summary.servedQty} / {summary.activeQty}
          </AppText>
          <AppText variant="caption" color="textOnPrimaryMuted">
            items served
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
