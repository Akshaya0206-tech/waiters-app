import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { ChipRow } from '@/components/common/Chip';
import { History } from '@/components/common/icons';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SearchBar } from '@/components/common/SearchBar';
import { EmptyState } from '@/components/common/States';
import { OrderCard } from '@/components/orders/OrderCard';
import { selectHistory, type HistoryFilter } from '@/features/orders/orderSelectors';
import { useNow } from '@/hooks/useNow';
import { useOrderStore } from '@/stores/orderStore';
import { spacing } from '@/theme/tokens';

const filters: { id: HistoryFilter; label: string }[] = [
  { id: 'TODAY', label: 'Today' },
  { id: 'YESTERDAY', label: 'Yesterday' },
  { id: 'ALL', label: 'All' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

export default function HistoryScreen() {
  const router = useRouter();
  const now = useNow();
  const orders = useOrderStore((state) => state.orders);
  const [filter, setFilter] = useState<HistoryFilter>('TODAY');
  const [search, setSearch] = useState('');
  const visible = useMemo(() => selectHistory(orders, filter, search, now), [filter, now, orders, search]);
  const open = useCallback(
    (id: string) => router.push({ pathname: '/order/[id]', params: { id } }),
    [router],
  );
  const isFiltered = filter !== 'ALL' || search.trim().length > 0;

  return (
    <ScreenContainer>
      <AppHeader title="Order History" subtitle="Completed and cancelled orders." />
      <View style={styles.search}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search table or order number..." />
      </View>
      <ChipRow options={filters} value={filter} onChange={setFilter} />
      <FlatList
        data={visible}
        keyExtractor={(order) => order.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => <OrderCard order={item} now={now} onPress={open} />}
        ListEmptyComponent={
          <EmptyState
            icon={History}
            title="No orders found"
            message={
              isFiltered ? 'No closed orders match this filter.' : 'Closed orders will appear here.'
            }
            action={
              isFiltered
                ? {
                    label: 'Show all history',
                    onPress: () => {
                      setFilter('ALL');
                      setSearch('');
                    },
                  }
                : { label: 'Go to tables', onPress: () => router.navigate('/tables') }
            }
          />
        }
      />
    </ScreenContainer>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  search: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
  list: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.sm },
  separator: { height: spacing.md },
});
