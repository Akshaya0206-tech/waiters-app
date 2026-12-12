import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { DemoPill } from '@/components/common/DemoPill';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { NewOrderSheet } from '@/components/tables/NewOrderSheet';
import { TableCard } from '@/components/tables/TableCard';
import { TableCleaningSheet } from '@/components/tables/TableCleaningSheet';
import { TableOverviewCard } from '@/components/tables/TableOverviewCard';
import { cartQuantity } from '@/features/cart/cartLogic';
import { startDraft } from '@/features/orders/orderActions';
import { isActiveOrder } from '@/features/orders/orderLogic';
import { findOrderHoldingTable } from '@/features/orders/orderSelectors';
import { markTableAvailable, startCleaning } from '@/features/tables/tableActions';
import { areaLabel, countTables, deriveTableStatus, selectTableViews } from '@/features/tables/tableLogic';
import { useNow } from '@/hooks/useNow';
import { localName, useT } from '@/i18n';
import { useCurrentWaiter } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import { useTable, useTableStore } from '@/stores/tableStore';
import { showToast } from '@/stores/toastStore';
import { sizes, spacing } from '@/theme/tokens';
import type { MealType, Order, Result, TableArea, TableStatus } from '@/types';
import { haptics } from '@/utils/haptics';
import { formatElapsed, formatLongDate, getGreeting } from '@/utils/time';

type AreaFilter = 'ALL' | TableArea;

const GRID_GAP = 10;

export default function TablesScreen() {
  const t = useT();
  const router = useRouter();
  const now = useNow();
  const waiter = useCurrentWaiter();
  const { width } = useWindowDimensions();
  const tables = useTableStore((state) => state.tables);
  const orders = useOrderStore((state) => state.orders);
  const drafts = useCartStore((state) => state.drafts);
  const [area, setArea] = useState<AreaFilter>('ALL');
  const [sheetTableId, setSheetTableId] = useState<string>();
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetTable = useTable(sheetTableId);
  const [cleaningTarget, setCleaningTarget] = useState<{ order: Order; status: TableStatus }>();
  const [cleaningOpen, setCleaningOpen] = useState(false);

  const views = useMemo(() => selectTableViews(tables, orders), [tables, orders]);
  const visibleViews = area === 'ALL' ? views : views.filter((view) => view.table.area === area);

  const areaFilters: { id: AreaFilter; label: string }[] = [
    { id: 'ALL', label: t('All Tables') },
    { id: 'AC', label: areaLabel('AC') },
    { id: 'NON_AC', label: areaLabel('NON_AC') },
  ];

  const columns = width >= 600 ? 4 : 3;
  const gridWidth = Math.min(width, sizes.maxContentWidth) - spacing.lg * 2;
  const cardWidth = Math.floor((gridWidth - GRID_GAP * (columns - 1)) / columns);

  const openTable = useCallback(
    (tableId: string) => {
      const order = findOrderHoldingTable(useOrderStore.getState().orders, tableId);
      if (order && !isActiveOrder(order)) {
        setCleaningTarget({ order, status: deriveTableStatus(order) });
        setCleaningOpen(true);
        return;
      }
      if (order) {
        router.push({ pathname: '/order/[id]', params: { id: order.id } });
        return;
      }
      setSheetTableId(tableId);
      setSheetOpen(true);
    },
    [router],
  );
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const closeCleaning = useCallback(() => setCleaningOpen(false), []);

  const updateTable = async (action: Promise<Result<Order>>, message: string) => {
    setCleaningOpen(false);
    const result = await action;
    if (result.ok) haptics.success();
    else haptics.error();
    showToast(result.ok ? message : result.error, result.ok ? 'success' : 'error');
  };

  const startOrder = (choice: { tableId: string; mealType: MealType; guestCount: number }) => {
    const result = startDraft(choice);
    setSheetOpen(false);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }
    router.push({ pathname: '/table/[tableId]/menu', params: { tableId: choice.tableId } });
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <AppText variant="micro" color="primary" weight="bold" style={styles.restaurant}>
              {t('MANI’S RESTAURANT')}
            </AppText>
            <DemoPill />
          </View>
          <View style={styles.headerRow}>
            <View style={styles.greeting}>
              <AppText variant="screenTitle" accessibilityRole="header" numberOfLines={2}>
                {getGreeting(now)}, {waiter && localName(waiter)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {formatLongDate(now)}
              </AppText>
            </View>
            <Pressable
              onPress={() => router.navigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel={t('Open profile')}
              hitSlop={4}>
              <Avatar name={waiter ? localName(waiter) : ''} size={48} />
            </Pressable>
          </View>
        </View>

        <TableOverviewCard {...countTables(views)} />
        <SegmentedControl options={areaFilters} value={area} onChange={setArea} />

        <View style={styles.grid}>
          {visibleViews.map(({ table, order, status, since }) => (
            <TableCard
              key={table.id}
              table={table}
              status={status}
              elapsed={since === undefined ? undefined : formatElapsed(since, now)}
              waiterId={order?.waiterId}
              isMine={order !== undefined && order.waiterId === waiter?.id}
              draftQty={cartQuantity(drafts[table.id])}
              width={cardWidth}
              onPress={openTable}
            />
          ))}
        </View>
      </ScrollView>

      <NewOrderSheet table={sheetTable} visible={sheetOpen} onClose={closeSheet} onStart={startOrder} />
      <TableCleaningSheet
        target={cleaningTarget}
        visible={cleaningOpen}
        onClose={closeCleaning}
        onStartCleaning={({ id, tableId }) =>
          void updateTable(startCleaning(id), t('Table {table} is being cleaned.', { table: tableId }))
        }
        onMarkAvailable={({ id, tableId }) =>
          void updateTable(markTableAvailable(id), t('Table {table} is available for new guests.', { table: tableId }))
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  header: { gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  restaurant: { letterSpacing: 1.6, flexShrink: 1 },
  greeting: { flex: 1, gap: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP },
});
