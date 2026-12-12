import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { IconButton } from '@/components/common/IconButton';
import { NotebookPen, Trash2 } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { VegIndicator } from '@/components/common/VegIndicator';
import { describeInstructions, MAX_LINE_QUANTITY, type ResolvedCartLine } from '@/features/cart/cartLogic';
import { colors, spacing } from '@/theme/tokens';
import { formatMoney } from '@/utils/money';

interface CartLineRowProps {
  line: ResolvedCartLine;
  isLast: boolean;
  onChangeQuantity: (quantity: number) => void;
  onEditNotes: () => void;
}

export function CartLineRow({ line, isLast, onChangeQuantity, onEditNotes }: CartLineRowProps) {
  const { item, dish, subtotalPaise } = line;
  const notes = describeInstructions(item.instructions);
  return (
    <View style={[styles.row, !isLast && styles.divided]}>
      <View style={styles.top}>
        <View style={styles.indicator}>
          <VegIndicator isVeg={dish.isVeg} />
        </View>
        <View style={styles.info}>
          <AppText variant="dish">{dish.name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {formatMoney(dish.pricePaise)} each
          </AppText>
          {notes ? (
            <AppText variant="caption" color="warning">
              {notes}
            </AppText>
          ) : null}
          {!dish.isAvailable && (
            <AppText variant="caption" color="error">
              Sold out. Remove this dish to continue.
            </AppText>
          )}
        </View>
        <MoneyText paise={subtotalPaise} variant="cardTitle" />
      </View>
      <View style={styles.controls}>
        <IconButton icon={Trash2} label={`Remove ${dish.name}`} onPress={() => onChangeQuantity(0)} />
        <IconButton
          icon={NotebookPen}
          label={`Special instructions for ${dish.name}`}
          onPress={onEditNotes}
          active={notes.length > 0}
        />
        <View style={styles.spacer} />
        <QuantityStepper
          value={item.quantity}
          label={dish.name}
          canIncrement={dish.isAvailable && item.quantity < MAX_LINE_QUANTITY}
          onDecrement={() => onChangeQuantity(item.quantity - 1)}
          onIncrement={() => onChangeQuantity(item.quantity + 1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.md, gap: spacing.sm },
  divided: { borderBottomWidth: 1, borderBottomColor: colors.border },
  top: { flexDirection: 'row', gap: spacing.sm },
  indicator: { paddingTop: 3 },
  info: { flex: 1, gap: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', marginLeft: -spacing.xs },
  spacer: { flex: 1 },
});
