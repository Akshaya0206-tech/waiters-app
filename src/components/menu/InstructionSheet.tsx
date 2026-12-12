import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomSheet, SheetBody, SheetFooter } from '@/components/common/BottomSheet';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Chip } from '@/components/common/Chip';
import { NoteInput } from '@/components/common/NoteInput';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import {
  addDish,
  describeInstructions,
  hasInstructions,
  NO_INSTRUCTIONS,
  QUICK_INSTRUCTIONS,
  setLineInstructions,
} from '@/features/cart/cartLogic';
import { localName, useT } from '@/i18n';
import { useCartStore } from '@/stores/cartStore';
import { spacing } from '@/theme/tokens';
import type { CartItem, DishInstructions, MenuItem } from '@/types';
import { haptics } from '@/utils/haptics';

export interface InstructionTarget {
  dish: MenuItem;
  /** Set when a specific cart line is edited. */
  lineId?: string;
}

interface InstructionSheetProps {
  tableId: string;
  target: InstructionTarget | null;
  visible: boolean;
  onClose: () => void;
}

const NO_ITEMS: CartItem[] = [];

/** Adds or edits cooking instructions for one dish in a table's draft. */
export function InstructionSheet({ tableId, target, visible, onClose }: InstructionSheetProps) {
  const t = useT();
  const items = useCartStore((state) => state.drafts[tableId]?.items ?? NO_ITEMS);
  const updateItems = useCartStore((state) => state.updateItems);
  const lines = target ? items.filter((item) => item.menuItemId === target.dish.id) : NO_ITEMS;

  const save = (lineId: string | null, instructions: DishInstructions, quantity: number) => {
    if (!target) return;
    haptics.tap();
    updateItems(tableId, (current) =>
      lineId
        ? setLineInstructions(current, lineId, instructions, quantity)
        : addDish(current, target.dish.id, instructions),
    );
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('Special Instructions')}
      subtitle={target ? localName(target.dish) : undefined}>
      {target && (
        <InstructionForm
          key={`${target.dish.id}-${target.lineId ?? ''}`}
          lines={lines}
          initialLineId={target.lineId}
          onSave={save}
        />
      )}
    </BottomSheet>
  );
}

interface InstructionFormProps {
  lines: CartItem[];
  initialLineId: string | undefined;
  onSave: (lineId: string | null, instructions: DishInstructions, quantity: number) => void;
}

function InstructionForm({ lines, initialLineId, onSave }: InstructionFormProps) {
  const t = useT();
  const initial = lines.find((line) => line.id === initialLineId) ?? lines[0];
  const [lineId, setLineId] = useState(initial?.id ?? null);
  const [value, setValue] = useState<DishInstructions>(initial?.instructions ?? NO_INSTRUCTIONS);
  const [quantity, setQuantity] = useState(initial?.quantity ?? 1);
  const line = lines.find((candidate) => candidate.id === lineId);

  const selectLine = (next: CartItem) => {
    setLineId(next.id);
    setValue(next.instructions);
    setQuantity(next.quantity);
  };
  const toggle = (label: string) =>
    setValue((current) => ({
      ...current,
      quick: current.quick.includes(label)
        ? current.quick.filter((entry) => entry !== label)
        : [...current.quick, label],
    }));

  return (
    <>
      <SheetBody>
        {lines.length > 1 && !initialLineId && (
          <View style={styles.section}>
            <AppText variant="label">{t('Which portion?')}</AppText>
            <View style={styles.chips}>
              {lines.map((candidate) => (
                <Chip
                  key={candidate.id}
                  label={`${candidate.quantity} × ${describeInstructions(candidate.instructions) || t('Regular')}`}
                  selected={candidate.id === lineId}
                  onPress={() => selectLine(candidate)}
                />
              ))}
            </View>
          </View>
        )}
        <View style={styles.section}>
          <AppText variant="label">{t('Quick select')}</AppText>
          <View style={styles.chips}>
            {QUICK_INSTRUCTIONS.map((label) => (
              <Chip
                key={label}
                label={t(label)}
                multiple
                selected={value.quick.includes(label)}
                onPress={() => toggle(label)}
              />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <AppText variant="label">{t('Custom instruction')}</AppText>
          <NoteInput
            value={value.custom}
            onChangeText={(custom) => setValue((current) => ({ ...current, custom }))}
            placeholder={t('For example, cut into small pieces')}
            label={t('Custom instruction')}
          />
        </View>
        {line && line.quantity > 1 && (
          <View style={styles.apply}>
            <View style={styles.applyText}>
              <AppText variant="label">{t('Apply to')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {quantity === line.quantity
                  ? t('All {count} portions', { count: line.quantity })
                  : t('{count} of {total}. The rest stay as they are.', { count: quantity, total: line.quantity })}
              </AppText>
            </View>
            <QuantityStepper
              value={quantity}
              label={t('portions')}
              canDecrement={quantity > 1}
              canIncrement={quantity < line.quantity}
              onDecrement={() => setQuantity((count) => Math.max(1, count - 1))}
              onIncrement={() => setQuantity((count) => Math.min(line.quantity, count + 1))}
            />
          </View>
        )}
      </SheetBody>
      <SheetFooter>
        <View style={styles.actions}>
          <SecondaryButton
            label={t('Clear')}
            disabled={!hasInstructions(value)}
            onPress={() => setValue(NO_INSTRUCTIONS)}
            style={styles.clear}
          />
          <PrimaryButton
            label={t(line ? 'Save Instructions' : 'Add Dish')}
            onPress={() => onSave(line?.id ?? null, value, quantity)}
            style={styles.save}
          />
        </View>
      </SheetFooter>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm },
  apply: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  applyText: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.md },
  clear: { flex: 1 },
  save: { flex: 2 },
});
