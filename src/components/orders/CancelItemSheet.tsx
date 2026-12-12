import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomSheet, SheetBody, SheetFooter } from '@/components/common/BottomSheet';
import { PrimaryButton } from '@/components/common/Button';
import { Chip } from '@/components/common/Chip';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { orderedDishName } from '@/features/menu/menuLogic';
import { pendingQty } from '@/features/orders/orderLogic';
import { CANCELLATION_REASONS } from '@/features/orders/orderSelectors';
import { useT } from '@/i18n';
import { spacing } from '@/theme/tokens';
import type { CancellationReason, OrderLine } from '@/types';

export interface CancelRequest {
  line: OrderLine;
  quantity: number;
  reason: CancellationReason;
}

interface CancelItemSheetProps {
  line: OrderLine | undefined;
  visible: boolean;
  onClose: () => void;
  /** The screen asks for a final confirmation before cancelling. */
  onContinue: (request: CancelRequest) => void;
}

export function CancelItemSheet({ line, visible, onClose, onContinue }: CancelItemSheetProps) {
  const t = useT();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('Cancel Item')}
      subtitle={line && orderedDishName(line)}>
      {line && <CancelItemForm key={line.id} line={line} onContinue={onContinue} />}
    </BottomSheet>
  );
}

function CancelItemForm({ line, onContinue }: { line: OrderLine; onContinue: CancelItemSheetProps['onContinue'] }) {
  const t = useT();
  const max = pendingQty(line);
  const [quantity, setQuantity] = useState(max);
  const [reason, setReason] = useState<CancellationReason | null>(null);

  return (
    <>
      <SheetBody>
        <View style={styles.row}>
          <View style={styles.fill}>
            <AppText variant="label">{t('Quantity to cancel')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('{count} not served yet', { count: max })}
            </AppText>
          </View>
          <QuantityStepper
            value={quantity}
            label={t('quantity to cancel')}
            canDecrement={quantity > 1}
            canIncrement={quantity < max}
            onDecrement={() => setQuantity((count) => Math.max(1, count - 1))}
            onIncrement={() => setQuantity((count) => Math.min(max, count + 1))}
          />
        </View>
        <View style={styles.reasons}>
          <AppText variant="label">{t('Reason')}</AppText>
          <View style={styles.chips}>
            {CANCELLATION_REASONS.map(({ id, label }) => (
              <Chip key={id} label={t(label)} selected={reason === id} onPress={() => setReason(id)} />
            ))}
          </View>
        </View>
      </SheetBody>
      <SheetFooter>
        <PrimaryButton
          label={
            reason
              ? t('Cancel {count} × {dish}', { count: quantity, dish: orderedDishName(line) })
              : t('Select a reason')
          }
          tone="danger"
          disabled={!reason}
          onPress={() => reason && onContinue({ line, quantity, reason })}
        />
      </SheetFooter>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reasons: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm },
});
