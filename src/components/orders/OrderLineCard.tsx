import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { AppText } from '@/components/common/AppText';
import { Check } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { deliveryStatusStyles, StatusBadge } from '@/components/common/StatusBadge';
import { VegIndicator } from '@/components/common/VegIndicator';
import { describeInstructions } from '@/features/cart/cartLogic';
import { orderedDishName } from '@/features/menu/menuLogic';
import { activeQty, cancelledQty, deliveryStatus, lastDeliveredAt, pendingQty } from '@/features/orders/orderLogic';
import { useT } from '@/i18n';
import { colors, motion, radius, sizes, spacing } from '@/theme/tokens';
import type { OrderLine } from '@/types';
import { formatTime } from '@/utils/time';

interface OrderLineCardProps {
  line: OrderLine;
  orderedAt: number;
  editable: boolean;
  onToggleServed: (lineId: string, served: boolean) => void;
  onAdjust: (lineId: string, delta: 1 | -1) => void;
  onCancel: (lineId: string) => void;
}

/** One ordered dish with its delivery controls. Read-only when not editable. */
export const OrderLineCard = memo(function OrderLineCard({
  line,
  orderedAt,
  editable,
  onToggleServed,
  onAdjust,
  onCancel,
}: OrderLineCardProps) {
  const t = useT();
  const name = orderedDishName(line);
  const active = activeQty(line);
  const pending = pendingQty(line);
  const cancelled = cancelledQty(line);
  const status = deliveryStatus(line);
  const served = status === 'SERVED';
  const servedAt = lastDeliveredAt(line);
  const notes = describeInstructions(line.instructions);
  const badgeLabel =
    status === 'PARTIAL'
      ? t('{served}/{total} Served — Partially Served', { served: line.deliveredQty, total: active })
      : `${line.deliveredQty}/${active} ${t(deliveryStatusStyles[status].label)}`;

  return (
    <View style={[styles.card, { borderLeftColor: served ? colors.success : colors.warning }]}>
      <View style={styles.top}>
        {editable && (
          <Pressable
            onPress={() => onToggleServed(line.id, !served)}
            accessibilityRole="checkbox"
            accessibilityLabel={t('{dish}, all served', { dish: name })}
            accessibilityState={{ checked: served ? true : status === 'PARTIAL' ? 'mixed' : false }}
            style={styles.checkTouch}>
            <View style={[styles.checkbox, served && styles.checked]}>
              {served && (
                <Animated.View entering={ZoomIn.duration(motion.fast)}>
                  <Check size={18} color={colors.textOnPrimary} strokeWidth={3.25} />
                </Animated.View>
              )}
            </View>
          </Pressable>
        )}
        <View style={styles.info}>
          <View style={styles.titleRow}>
            <AppText variant="dish" style={styles.name}>
              {`${name} ×\u00A0${active}`}
            </AppText>
            <MoneyText paise={line.unitPricePaise * active} />
          </View>
          <View style={styles.meta}>
            <VegIndicator isVeg={line.isVeg} />
            <StatusBadge status={deliveryStatusStyles[status]} label={badgeLabel} />
          </View>
          {notes ? (
            <AppText variant="caption" color="warning">
              {notes}
            </AppText>
          ) : null}
          <AppText variant="caption" color="textSecondary">
            {t('Ordered {time}', { time: formatTime(orderedAt) })}
            {servedAt !== null &&
              ` · ${t(served ? 'Served {time}' : 'Last served {time}', { time: formatTime(servedAt) })}`}
          </AppText>
          {cancelled > 0 && (
            <AppText variant="caption" color="error">
              {t('Ordered {ordered}, {cancelled} cancelled', { ordered: line.orderedQty, cancelled })}
            </AppText>
          )}
        </View>
      </View>
      {editable && (
        <View style={styles.controls}>
          {pending > 0 ? (
            <Pressable
              onPress={() => onCancel(line.id)}
              accessibilityRole="button"
              accessibilityLabel={t('Cancel {dish}', { dish: name })}
              style={({ pressed }) => [styles.cancel, pressed && styles.cancelPressed]}>
              <AppText variant="label" color="error">
                {t('Cancel item')}
              </AppText>
            </Pressable>
          ) : (
            <View />
          )}
          <QuantityStepper
            value={line.deliveredQty}
            display={`${line.deliveredQty}/${active}`}
            label={t('served {dish}', { dish: name })}
            canDecrement={line.deliveredQty > 0}
            canIncrement={pending > 0}
            onDecrement={() => onAdjust(line.id, -1)}
            onIncrement={() => onAdjust(line.id, 1)}
          />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  top: { flexDirection: 'row', gap: spacing.xs },
  checkTouch: {
    width: sizes.touch,
    height: sizes.touch,
    marginLeft: -spacing.sm,
    marginTop: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checked: { backgroundColor: colors.success, borderColor: colors.success },
  info: { flex: 1, gap: 6 },
  titleRow: { flexDirection: 'row', gap: spacing.sm },
  name: { flex: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cancel: { minHeight: sizes.touch, paddingHorizontal: spacing.sm, borderRadius: radius.sm, justifyContent: 'center' },
  cancelPressed: { backgroundColor: colors.errorBackground },
});
