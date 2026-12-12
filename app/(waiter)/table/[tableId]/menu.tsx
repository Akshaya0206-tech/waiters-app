import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { Chip, ChipRow } from '@/components/common/Chip';
import { IconButton } from '@/components/common/IconButton';
import { Search, ShoppingBag, Utensils } from '@/components/common/icons';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SearchBar } from '@/components/common/SearchBar';
import { EmptyState } from '@/components/common/States';
import { CartSummaryBar } from '@/components/menu/CartSummaryBar';
import { InstructionSheet, type InstructionTarget } from '@/components/menu/InstructionSheet';
import { MenuItemRow } from '@/components/menu/MenuItemRow';
import { addDish, describeInstructions, hasInstructions, removeOneDish } from '@/features/cart/cartLogic';
import { filterMenu, mealLabel, type MenuFilterId } from '@/features/menu/menuLogic';
import { formatOrderNumber } from '@/features/orders/orderSelectors';
import { useCartSummary } from '@/hooks/useCartSummary';
import { useGoBack } from '@/hooks/useGoBack';
import { localName, plural, useT } from '@/i18n';
import { useCartStore } from '@/stores/cartStore';
import { useMenuStore } from '@/stores/menuStore';
import { useOrder } from '@/stores/orderStore';
import { colors, sizes, spacing } from '@/theme/tokens';
import type { MenuCategory, MenuItem } from '@/types';
import { haptics } from '@/utils/haptics';

type Row = { type: 'heading'; id: string; category: MenuCategory } | { type: 'dish'; id: string; dish: MenuItem };

export default function MenuScreen() {
  const t = useT();
  const { tableId } = useLocalSearchParams<{ tableId: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const { draft, lines, quantity, totalPaise } = useCartSummary(tableId);
  const order = useOrder(draft?.orderId ?? undefined);
  const categories = useMenuStore((state) => state.categories);
  const menu = useMenuStore((state) => state.items);
  const updateItems = useCartStore((state) => state.updateItems);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<MenuFilterId>('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [noteTarget, setNoteTarget] = useState<InstructionTarget | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);

  const mealType = draft?.mealType ?? 'LUNCH';

  // Categories without a dish for this meal would only lead to empty lists.
  const filters = useMemo((): { id: MenuFilterId; label: string }[] => {
    const served = new Set(menu.filter((dish) => dish.meals.includes(mealType)).map((dish) => dish.categoryId));
    return [
      { id: 'all', label: t('All') },
      { id: 'popular', label: t('Popular') },
      ...categories
        .filter((category) => served.has(category.id))
        .map((category) => ({ id: category.id, label: localName(category) })),
    ];
  }, [categories, mealType, menu, t]);

  const rows = useMemo((): Row[] => {
    const dishes = filterMenu(menu, { mealType, filter, vegOnly, search });
    const toRow = (dish: MenuItem): Row => ({ type: 'dish', id: dish.id, dish });
    if (filter !== 'all' || search.trim()) return dishes.map(toRow);
    return categories.flatMap((category): Row[] => {
      const inCategory = dishes.filter((dish) => dish.categoryId === category.id);
      if (inCategory.length === 0) return [];
      return [{ type: 'heading', id: category.id, category }, ...inCategory.map(toRow)];
    });
  }, [categories, filter, mealType, menu, search, vegOnly]);

  const cartByDish = useMemo(() => {
    const byDish = new Map<string, { quantity: number; notes: string[] }>();
    for (const { item } of lines) {
      const entry = byDish.get(item.menuItemId) ?? { quantity: 0, notes: [] };
      entry.quantity += item.quantity;
      if (hasInstructions(item.instructions)) {
        entry.notes.push(`${item.quantity} × ${describeInstructions(item.instructions)}`);
      }
      byDish.set(item.menuItemId, entry);
    }
    return byDish;
  }, [lines]);

  const add = useCallback(
    (dish: MenuItem) => {
      haptics.tap();
      updateItems(tableId, (items) => addDish(items, dish.id));
    },
    [tableId, updateItems],
  );
  const remove = useCallback(
    (dish: MenuItem) => {
      haptics.tap();
      updateItems(tableId, (items) => removeOneDish(items, dish.id));
    },
    [tableId, updateItems],
  );
  const editNotes = useCallback((dish: MenuItem) => {
    setNoteTarget({ dish });
    setNotesOpen(true);
  }, []);
  const closeNotes = useCallback(() => setNotesOpen(false), []);

  const changeSearch = (value: string) => {
    setSearch(value);
    // Searching always starts from the whole menu, whatever chip was active.
    if (value.trim() && !search.trim()) setFilter('all');
  };
  const openCart = () => router.push({ pathname: '/table/[tableId]/cart', params: { tableId } });

  if (!draft) {
    return (
      <ScreenContainer>
        <AppHeader title={t('Table {table}', { table: tableId })} onBack={goBack} />
        <EmptyState
          icon={Utensils}
          title={t('No order in progress')}
          message={t('Choose a table to start taking an order.')}
          action={{ label: t('Go to tables'), onPress: () => router.dismissTo('/tables') }}
        />
      </ScreenContainer>
    );
  }

  const otherMeal = mealType === 'LUNCH' ? 'DINNER' : 'LUNCH';
  const otherMealMatches = search.trim()
    ? filterMenu(menu, { mealType: otherMeal, filter: 'all', vegOnly: false, search }).length
    : 0;

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <View style={styles.top}>
          <AppHeader
            title={`${t('Table {table}', { table: tableId })} · ${mealLabel(mealType)}`}
            subtitle={
              order
                ? t('Adding to order {number} · Round {round}', {
                    number: formatOrderNumber(order.number),
                    round: order.rounds.length + 1,
                  })
                : plural(draft.guestCount, 'guest')
            }
            onBack={goBack}
            right={
              <IconButton
                icon={ShoppingBag}
                label={t('Cart, {items}', { items: plural(quantity, 'item') })}
                badge={quantity}
                active
                disabled={quantity === 0}
                onPress={openCart}
              />
            }
          />
          <View style={styles.search}>
            <View style={styles.fill}>
              <SearchBar value={search} onChangeText={changeSearch} placeholder={t('Search dish or item code...')} />
            </View>
            <Chip label={t('Veg Only')} selected={vegOnly} multiple onPress={() => setVegOnly((value) => !value)} />
          </View>
          <ChipRow options={filters} value={filter} onChange={setFilter} />
        </View>

        <FlatList
          data={rows}
          keyExtractor={(row) => `${row.type}-${row.id}`}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={12}
          style={styles.fill}
          contentContainerStyle={styles.list}
          renderItem={({ item: row }) => {
            if (row.type === 'heading') {
              return (
                <AppText variant="micro" weight="bold" color="textSecondary" style={styles.heading}>
                  {localName(row.category).toUpperCase()}
                </AppText>
              );
            }
            const inCart = cartByDish.get(row.dish.id);
            return (
              <MenuItemRow
                dish={row.dish}
                quantity={inCart?.quantity ?? 0}
                notes={inCart?.notes.join('\n') ?? ''}
                onAdd={add}
                onRemove={remove}
                onEditNotes={editNotes}
              />
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={Search}
              title={t('No dishes found')}
              message={
                otherMealMatches === 0
                  ? t('Try another name or item code, or clear the filters.')
                  : otherMealMatches === 1
                    ? t('One match on the {meal} menu only.', { meal: mealLabel(otherMeal).toLowerCase() })
                    : t('{count} matches on the {meal} menu only.', {
                        count: otherMealMatches,
                        meal: mealLabel(otherMeal).toLowerCase(),
                      })
              }
              action={{
                label: t('Show all dishes'),
                onPress: () => {
                  setSearch('');
                  setFilter('all');
                  setVegOnly(false);
                },
              }}
            />
          }
        />
        <CartSummaryBar quantity={quantity} totalPaise={totalPaise} onReview={openCart} />
      </KeyboardAvoidingView>
      <InstructionSheet tableId={tableId} target={noteTarget} visible={notesOpen} onClose={closeNotes} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: {
    paddingBottom: spacing.xs,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: sizes.touch,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  list: { flexGrow: 1 },
  heading: {
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
