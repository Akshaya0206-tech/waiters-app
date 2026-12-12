import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomSheet, SheetBody, SheetFooter } from '@/components/common/BottomSheet';
import { PrimaryButton } from '@/components/common/Button';
import { CircleCheck, Sparkles } from '@/components/common/icons';
import { StatusBadge, tableStatusStyles } from '@/components/common/StatusBadge';
import { formatOrderNumber } from '@/features/orders/orderSelectors';
import { useT } from '@/i18n';
import { useWaiterName } from '@/stores/authStore';
import type { Order, TableStatus } from '@/types';

interface TableCleaningSheetProps {
  /** The table as it was when tapped, so the content holds still while closing. */
  target: { order: Order; status: TableStatus } | undefined;
  visible: boolean;
  onClose: () => void;
  onStartCleaning: (order: Order) => void;
  onMarkAvailable: (order: Order) => void;
}

/** Moves a paid table to cleaning, and a cleaned table back to available. */
export function TableCleaningSheet({
  target,
  visible,
  onClose,
  onStartCleaning,
  onMarkAvailable,
}: TableCleaningSheetProps) {
  const t = useT();
  const waiterName = useWaiterName(target?.order.waiterId ?? '');
  const order = target?.order;
  const isCleaning = target?.status === 'CLEANING';
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('Table {table}', { table: order?.tableId ?? '' })}
      subtitle={order && `${t('Order {number}', { number: formatOrderNumber(order.number) })} · ${waiterName}`}>
      {order && (
        <>
          <SheetBody>
            <View style={styles.status}>
              <StatusBadge status={tableStatusStyles[target.status]} />
            </View>
            <AppText color="textSecondary">
              {isCleaning
                ? t('When the table is clean and set, make it available for new guests.')
                : t('The bill is paid. Start cleaning once the guests have left.')}
            </AppText>
          </SheetBody>
          <SheetFooter>
            {isCleaning ? (
              <PrimaryButton label={t('Mark as Available')} icon={CircleCheck} onPress={() => onMarkAvailable(order)} />
            ) : (
              <PrimaryButton label={t('Start Cleaning')} icon={Sparkles} onPress={() => onStartCleaning(order)} />
            )}
          </SheetFooter>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row' },
});
