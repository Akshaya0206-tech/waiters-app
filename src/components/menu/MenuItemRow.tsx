import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { IconButton } from '@/components/common/IconButton';
import { NotebookPen, Plus } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { VegIndicator } from '@/components/common/VegIndicator';
import { localName, useT } from '@/i18n';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import type { MenuItem } from '@/types';

interface MenuItemRowProps {
  dish: MenuItem;
  quantity: number;
  /** One line per customised portion, for example "1 × Less spicy". */
  notes: string;
  onAdd: (dish: MenuItem) => void;
  onRemove: (dish: MenuItem) => void;
  onEditNotes: (dish: MenuItem) => void;
}

export const MenuItemRow = memo(function MenuItemRow({
  dish,
  quantity,
  notes,
  onAdd,
  onRemove,
  onEditNotes,
}: MenuItemRowProps) {
  const t = useT();
  const name = localName(dish);
  const soldOut = !dish.isAvailable;
  return (
    <View style={[styles.row, quantity > 0 && styles.rowSelected]}>
      <View style={[styles.info, soldOut && styles.muted]}>
        <AppText variant="dish" numberOfLines={3}>
          {name}
        </AppText>
        <View style={styles.meta}>
          <VegIndicator isVeg={dish.isVeg} />
          <MoneyText paise={dish.pricePaise} />
          <AppText variant="caption" color="textSecondary">
            {dish.code}
          </AppText>
        </View>
        {notes ? (
          <AppText variant="caption" color="warning" numberOfLines={2}>
            {notes}
          </AppText>
        ) : null}
      </View>

      {soldOut ? (
        <View style={styles.soldOut} accessible accessibilityLabel={t('{dish} is sold out', { dish: name })}>
          <AppText variant="label" color="disabledText">
            {t('Sold out')}
          </AppText>
        </View>
      ) : (
        <View style={styles.actions}>
          <IconButton
            icon={NotebookPen}
            label={t('Special instructions for {dish}', { dish: name })}
            onPress={() => onEditNotes(dish)}
            active={notes.length > 0}
          />
          {quantity > 0 ? (
            <QuantityStepper
              value={quantity}
              label={name}
              onDecrement={() => onRemove(dish)}
              onIncrement={() => onAdd(dish)}
            />
          ) : (
            <Pressable
              onPress={() => onAdd(dish)}
              accessibilityRole="button"
              accessibilityLabel={t('Add {dish}', { dish: name })}
              style={({ pressed }) => [styles.add, pressed && styles.addPressed]}>
              <AppText variant="label" weight="bold" color="primary" maxFontSizeMultiplier={1.1}>
                {t('ADD')}
              </AppText>
              <Plus size={16} color={colors.primary} strokeWidth={2.75} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 76,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.surface,
  },
  rowSelected: { borderLeftColor: colors.primary },
  info: { flex: 1, gap: 5 },
  muted: { opacity: 0.5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', alignItems: 'center' },
  add: {
    width: 92,
    height: sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  addPressed: { backgroundColor: colors.primarySoft },
  soldOut: {
    height: sizes.touch - 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.disabledBackground,
  },
});
