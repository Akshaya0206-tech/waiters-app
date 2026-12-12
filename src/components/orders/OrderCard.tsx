import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { ChevronRight } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { ProgressBar } from '@/components/common/ProgressBar';
import { orderStatusStyles, StatusBadge } from '@/components/common/StatusBadge';
import { mealLabel } from '@/features/menu/menuLogic';
import { summarizeOrder } from '@/features/orders/orderLogic';
import { displayStatus, formatOrderNumber } from '@/features/orders/orderSelectors';
import { plural, useT } from '@/i18n';
import { useWaiterName } from '@/stores/authStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { Order } from '@/types';
import { formatDate, formatElapsed, formatTime } from '@/utils/time';
import { TableSquare } from './OrderFacts';

interface OrderCardProps {
  order: Order;
  now: number;
  onPress: (orderId: string) => void;
}

/** Summary of an active or closed order. The details adapt to its state. */
export const OrderCard = memo(function OrderCard({ order, now, onPress }: OrderCardProps) {
  const t = useT();
  const waiterName = useWaiterName(order.waiterId);
  const summary = summarizeOrder(order);
  const status = orderStatusStyles[displayStatus(order)];
  const closed = order.closedAt !== null;
  return (
    <Pressable
      onPress={() => onPress(order.id)}
      accessibilityRole="button"
      accessibilityLabel={t('Order {number}, table {table}, {status}. View details', {
        number: formatOrderNumber(order.number),
        table: order.tableId,
        status: t(status.label),
      })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.top}>
        <TableSquare tableId={order.tableId} />
        <View style={styles.info}>
          <View style={styles.between}>
            <AppText variant="cardTitle">{formatOrderNumber(order.number)}</AppText>
            <StatusBadge status={status} />
          </View>
          <AppText variant="caption" color="textSecondary">
            {mealLabel(order.mealType)} · {plural(order.guestCount, 'guest')}
            {closed && ` · ${waiterName}`}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {order.closedAt === null
              ? `${formatTime(order.createdAt)} · ${formatElapsed(order.createdAt, now)}`
              : t('{date} · Closed {time}', { date: formatDate(order.closedAt), time: formatTime(order.closedAt) })}
          </AppText>
        </View>
      </View>
      {!closed && (
        <View style={styles.progress}>
          <ProgressBar progress={summary.progress} />
          <AppText variant="caption" color="textSecondary">
            {t('{served} of {total} served', { served: summary.servedQty, total: summary.activeQty })}
          </AppText>
        </View>
      )}
      <View style={[styles.between, styles.footer]}>
        <View style={styles.amount}>
          <MoneyText paise={summary.totalPaise} variant="cardTitle" />
          <AppText variant="caption" color="textSecondary">
            {closed ? plural(summary.activeQty, 'item') : t('Estimated')}
          </AppText>
        </View>
        <View style={styles.details}>
          <AppText variant="label" color="primary">
            {t('View Details')}
          </AppText>
          <ChevronRight size={18} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.background },
  top: { flexDirection: 'row', gap: spacing.md },
  info: { flex: 1, gap: 2 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  progress: { gap: 6 },
  footer: { paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  amount: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  details: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
