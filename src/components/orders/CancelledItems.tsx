import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { deliveryStatusStyles, StatusBadge } from '@/components/common/StatusBadge';
import { orderedDishName } from '@/features/menu/menuLogic';
import { orderLines } from '@/features/orders/orderLogic';
import { cancellationLabel } from '@/features/orders/orderSelectors';
import { useT } from '@/i18n';
import { spacing } from '@/theme/tokens';
import type { Order } from '@/types';
import { formatTime } from '@/utils/time';

/** Every cancellation on the order, with its reason and time. */
export function CancelledItems({ order }: { order: Order }) {
  const t = useT();
  const entries = orderLines(order).flatMap((line) =>
    line.cancellations.map((event) => ({ ...event, name: orderedDishName(line) })),
  );
  if (entries.length === 0) return null;
  return (
    <View style={styles.section}>
      <AppText variant="cardTitle" accessibilityRole="header">
        {t('Cancelled items')}
      </AppText>
      <Card style={styles.card}>
        {entries.map((entry) => (
          <View key={entry.id} style={styles.row}>
            <View style={styles.info}>
              <AppText variant="dish" color="textSecondary" style={styles.struck}>
                {`${entry.name} ×\u00A0${entry.quantity}`}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {cancellationLabel(entry.reason)} · {formatTime(entry.at)}
              </AppText>
            </View>
            <StatusBadge status={deliveryStatusStyles.CANCELLED} />
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  card: { gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  info: { flex: 1, gap: 2 },
  struck: { textDecorationLine: 'line-through' },
});
