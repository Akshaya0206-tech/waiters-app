import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { ChipRow } from '@/components/common/Chip';
import { ClipboardList } from '@/components/common/icons';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { OrderCard } from '@/components/orders/OrderCard';
import { selectActiveOrders, type ActiveFilter } from '@/features/orders/orderSelectors';
import { useNow } from '@/hooks/useNow';
import { useCurrentWaiter } from '@/stores/authStore';
import { useOrderStore } from '@/stores/orderStore';
import { spacing } from '@/theme/tokens';

const filters: { id: ActiveFilter; label: string }[] = [
  { id: 'ALL', label: 'All Active' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'SERVING', label: 'Serving' },
  { id: 'READY', label: 'Ready to Bill' },
  { id: 'BILLING', label: 'Billing' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const now = useNow();
  const waiterId = useCurrentWaiter()?.id ?? '';
  const orders = useOrderStore((state) => state.orders);
  const [filter, setFilter] = useState<ActiveFilter>('ALL');
  const visible = useMemo(() => selectActiveOrders(orders, waiterId, filter), [filter, orders, waiterId]);
  const open = useCallback(
    (id: string) => router.push({ pathname: '/order/[id]', params: { id } }),
    [router],
  );

  return (
    <ScreenContainer>
      <AppHeader title="My Orders" subtitle="Manage all your table orders in one place." />
      <ChipRow options={filters} value={filter} onChange={setFilter} />
      <FlatList
        data={visible}
        keyExtractor={(order) => order.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => <OrderCard order={item} now={now} onPress={open} />}
        ListEmptyComponent={
          <EmptyState
            icon={ClipboardList}
            title={filter === 'ALL' ? 'No active orders' : 'Nothing here right now'}
            message={
              filter === 'ALL'
                ? 'Orders you take will appear here. Choose a table to begin.'
                : 'None of your orders have this status.'
            }
            action={
              filter === 'ALL'
                ? { label: 'Go to tables', onPress: () => router.navigate('/tables') }
                : { label: 'Show all active', onPress: () => setFilter('ALL') }
            }
          />
        }
      />
    </ScreenContainer>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.sm },
  separator: { height: spacing.md },
});
