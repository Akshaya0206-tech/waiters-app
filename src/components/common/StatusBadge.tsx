import { StyleSheet, View } from 'react-native';
import { useT, type PlainKey } from '@/i18n';
import { colors, radius, spacing, type ColorName } from '@/theme/tokens';
import type { DeliveryStatus, TableStatus } from '@/types';
import type { DisplayStatus } from '@/features/orders/orderSelectors';
import { AppText } from './AppText';

export interface StatusStyle {
  label: PlainKey;
  text: ColorName;
  accent: ColorName;
  background: ColorName;
}

const green = { text: 'success', accent: 'success', background: 'successBackground' } as const;
const amber = { text: 'warning', accent: 'warning', background: 'warningBackground' } as const;
const blue = { text: 'occupiedText', accent: 'occupied', background: 'occupiedBackground' } as const;
const purple = { text: 'billing', accent: 'billing', background: 'billingBackground' } as const;
const teal = { text: 'cleaning', accent: 'cleaning', background: 'cleaningBackground' } as const;
const red = { text: 'error', accent: 'error', background: 'errorBackground' } as const;

export const tableStatusStyles: Record<TableStatus, StatusStyle> = {
  AVAILABLE: { label: 'Available', ...green },
  OCCUPIED: { label: 'Occupied', ...blue },
  SERVING: { label: 'Serving', ...blue },
  READY_TO_BILL: { label: 'Ready to Bill', ...amber },
  BILLING: { label: 'Billing', ...purple },
  PAID: { label: 'Bill Paid', ...purple },
  CLEANING: { label: 'Cleaning', ...teal },
};

export const orderStatusStyles: Record<DisplayStatus, StatusStyle> = {
  PENDING: { label: 'Pending', ...blue },
  SERVING: { label: 'Serving', ...blue },
  READY: { label: 'Ready to Bill', ...amber },
  BILLING: { label: 'Billing', ...purple },
  COMPLETED: { label: 'Completed', ...green },
  CANCELLED: { label: 'Cancelled', ...red },
};

export const deliveryStatusStyles: Record<DeliveryStatus, StatusStyle> = {
  PENDING: { label: 'Pending', ...amber },
  PARTIAL: { label: 'Partially Served', ...amber },
  SERVED: { label: 'Served', ...green },
  CANCELLED: { label: 'Cancelled', ...red },
};

interface StatusBadgeProps {
  status: StatusStyle;
  /** Overrides the default label, for example "2/3 Served". */
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const t = useT();
  return (
    <View style={[styles.badge, { backgroundColor: colors[status.background] }]}>
      <View style={[styles.dot, { backgroundColor: colors[status.accent] }]} />
      <AppText variant="micro" color={status.text}>
        {label ?? t(status.label)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
