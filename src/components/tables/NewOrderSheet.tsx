import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomSheet, SheetBody, SheetFooter } from '@/components/common/BottomSheet';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Check, Moon, Sun } from '@/components/common/icons';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { cartQuantity, splitItemsByMeal } from '@/features/cart/cartLogic';
import { mealLabel, suggestMeal } from '@/features/menu/menuLogic';
import { plural, useT, type PlainKey } from '@/i18n';
import { useCartStore, useDraft } from '@/stores/cartStore';
import { useMenuStore } from '@/stores/menuStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { MealType, RestaurantTable } from '@/types';
import { haptics } from '@/utils/haptics';

interface NewOrderSheetProps {
  table: RestaurantTable | undefined;
  visible: boolean;
  onClose: () => void;
  onStart: (choice: { tableId: string; mealType: MealType; guestCount: number }) => void;
}

export function NewOrderSheet({ table, visible, onClose, onStart }: NewOrderSheetProps) {
  const t = useT();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('Start New Order')}
      subtitle={
        table && t('Table {table} · {seats} · Dine-in', { table: table.label, seats: plural(table.seats, 'seat') })
      }>
      {/* Remounted per table so every table starts from its own defaults. */}
      {table && <NewOrderForm key={table.id} table={table} onStart={onStart} />}
    </BottomSheet>
  );
}

const meals: { id: MealType; subtitle: PlainKey; icon: typeof Sun }[] = [
  { id: 'LUNCH', subtitle: 'Lunch Menu', icon: Sun },
  { id: 'DINNER', subtitle: 'Dinner Menu', icon: Moon },
];

function NewOrderForm({ table, onStart }: { table: RestaurantTable; onStart: NewOrderSheetProps['onStart'] }) {
  const t = useT();
  const draft = useDraft(table.id);
  const removeDraft = useCartStore((state) => state.removeDraft);
  const menu = useMenuStore((state) => state.items);
  const [guests, setGuests] = useState(draft?.guestCount ?? Math.min(2, table.seats));
  const [mealType, setMealType] = useState<MealType>(() => draft?.mealType ?? suggestMeal(Date.now()));

  const draftQty = cartQuantity(draft);
  const removedQty = draft ? cartQuantity({ items: splitItemsByMeal(draft.items, menu, mealType).removed }) : 0;

  return (
    <>
      <SheetBody>
        {draftQty > 0 && (
          <View style={styles.draft}>
            <View style={styles.draftText}>
              <AppText variant="label" color="warning">
                {t('Unfinished draft · {items}', { items: plural(draftQty, 'item') })}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {removedQty > 0
                  ? t('{items} not on the {meal} menu will be removed.', {
                      items: plural(removedQty, 'item'),
                      meal: mealLabel(mealType).toLowerCase(),
                    })
                  : t('Continue to pick up where you left off.')}
              </AppText>
            </View>
            <SecondaryButton label={t('Discard')} tone="danger" size="compact" onPress={() => removeDraft(table.id)} />
          </View>
        )}

        <View style={styles.guests}>
          <View style={styles.guestText}>
            <AppText variant="cardTitle">{t('Number of guests')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('Up to {count}', { count: table.seats })}
            </AppText>
          </View>
          <QuantityStepper
            value={guests}
            label={t('guests')}
            canDecrement={guests > 1}
            canIncrement={guests < table.seats}
            onDecrement={() => {
              haptics.tap();
              setGuests((count) => Math.max(1, count - 1));
            }}
            onIncrement={() => {
              haptics.tap();
              setGuests((count) => Math.min(table.seats, count + 1));
            }}
          />
        </View>

        <View style={styles.section}>
          <AppText variant="cardTitle">{t('Meal')}</AppText>
          <View style={styles.meals} accessibilityRole="radiogroup">
            {meals.map(({ id, subtitle, icon: Icon }) => {
              const selected = id === mealType;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    haptics.select();
                    setMealType(id);
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={mealLabel(id)}
                  accessibilityState={{ selected, checked: selected }}
                  style={[styles.meal, selected && styles.mealSelected]}>
                  <View style={styles.mealTop}>
                    <Icon size={26} color={selected ? colors.primary : colors.textSecondary} strokeWidth={1.75} />
                    <View style={[styles.radio, selected && styles.radioSelected]}>
                      {selected && <Check size={13} color={colors.textOnPrimary} strokeWidth={3.5} />}
                    </View>
                  </View>
                  <View>
                    <AppText variant="cardTitle">{mealLabel(id)}</AppText>
                    <AppText variant="caption" color="textSecondary">
                      {t(subtitle)}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SheetBody>
      <SheetFooter>
        <PrimaryButton
          label={t('View {meal} Menu', { meal: mealLabel(mealType) })}
          onPress={() => onStart({ tableId: table.id, mealType, guestCount: guests })}
        />
      </SheetFooter>
    </>
  );
}

const styles = StyleSheet.create({
  draft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningBackground,
  },
  draftText: { flex: 1, gap: 2 },
  guests: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  guestText: { flex: 1 },
  section: { gap: spacing.md },
  meals: { flexDirection: 'row', gap: spacing.md },
  meal: {
    flex: 1,
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  mealSelected: { borderColor: colors.primary, backgroundColor: colors.background },
  mealTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
