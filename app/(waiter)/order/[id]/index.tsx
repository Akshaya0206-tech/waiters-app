import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { BottomBar } from '@/components/common/BottomBar';
import { BottomSheet, SheetBody, SheetFooter } from '@/components/common/BottomSheet';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { ArrowRight, CircleCheck, ClipboardList, Lock, Plus } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { orderStatusStyles, StatusBadge } from '@/components/common/StatusBadge';
import { CancelItemSheet, type CancelRequest } from '@/components/orders/CancelItemSheet';
import { CancelledItems } from '@/components/orders/CancelledItems';
import { DeliveryProgressCard } from '@/components/orders/DeliveryProgressCard';
import { OrderFacts } from '@/components/orders/OrderFacts';
import { OrderSteps } from '@/components/orders/OrderSteps';
import { RoundSection } from '@/components/orders/RoundSection';
import { cartQuantity } from '@/features/cart/cartLogic';
import { mealLabel, orderedDishName } from '@/features/menu/menuLogic';
import {
  adjustDelivered,
  cancelItems,
  markReadyToBill,
  setLineServed,
  startAdditionalDraft,
} from '@/features/orders/orderActions';
import {
  billingEligibility,
  isActiveOrder,
  isEditableOrder,
  orderLines,
  summarizeOrder,
} from '@/features/orders/orderLogic';
import { displayStatus, formatOrderNumber, paymentLabel } from '@/features/orders/orderSelectors';
import { useGoBack } from '@/hooks/useGoBack';
import { useNow } from '@/hooks/useNow';
import { plural, useT } from '@/i18n';
import { useWaiterName } from '@/stores/authStore';
import { useCartStore, useDraft } from '@/stores/cartStore';
import { useOrder } from '@/stores/orderStore';
import { showToast } from '@/stores/toastStore';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import type { Order, Result } from '@/types';
import { haptics } from '@/utils/haptics';
import { formatDate, formatElapsed, formatTime } from '@/utils/time';

export default function OrderScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const order = useOrder(id);

  if (!order) {
    return (
      <ScreenContainer>
        <AppHeader title={t('Order')} onBack={goBack} />
        <EmptyState
          icon={ClipboardList}
          title={t('Order not found')}
          message={t('It may have been removed when the demo data was reset.')}
          action={{ label: t('Go to tables'), onPress: () => router.dismissTo('/tables') }}
        />
      </ScreenContainer>
    );
  }
  return <OrderDetails order={order} onBack={goBack} />;
}

function OrderDetails({ order, onBack }: { order: Order; onBack: () => void }) {
  const t = useT();
  const router = useRouter();
  const now = useNow();
  const waiterName = useWaiterName(order.waiterId);
  const draft = useDraft(order.tableId);
  const removeDraft = useCartStore((state) => state.removeDraft);

  const [cancelLineId, setCancelLineId] = useState<string>();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelRequest, setCancelRequest] = useState<CancelRequest | null>(null);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [readyOpen, setReadyOpen] = useState(false);

  const orderId = order.id;
  const summary = summarizeOrder(order);
  const status = orderStatusStyles[displayStatus(order)];
  const editable = isEditableOrder(order);
  const active = isActiveOrder(order);
  const unsentQty = draft?.orderId === orderId ? cartQuantity(draft) : 0;
  const eligibility = billingEligibility(order, unsentQty);
  const cancelsWholeOrder = cancelRequest !== null && cancelRequest.quantity === summary.activeQty;

  const reportDelivery = useCallback((result: Result<Order>, wasServed: boolean) => {
    if (!result.ok) {
      haptics.error();
      showToast(result.error, 'error');
    } else if (wasServed && summarizeOrder(result.value).pendingQty === 0) {
      // The bottom bar announces that every dish has been served.
      haptics.success();
    } else {
      haptics.tap();
    }
  }, []);
  const toggleServed = useCallback(
    async (lineId: string, served: boolean) => reportDelivery(await setLineServed(orderId, lineId, served), served),
    [orderId, reportDelivery],
  );
  const adjust = useCallback(
    async (lineId: string, delta: 1 | -1) => reportDelivery(await adjustDelivered(orderId, lineId, delta), delta > 0),
    [orderId, reportDelivery],
  );
  const openCancel = useCallback((lineId: string) => {
    setCancelLineId(lineId);
    setCancelOpen(true);
  }, []);
  const closeCancel = useCallback(() => setCancelOpen(false), []);
  const closeReady = useCallback(() => setReadyOpen(false), []);

  const addMore = () => {
    const result = startAdditionalDraft(orderId);
    if (result.ok) router.push({ pathname: '/table/[tableId]/menu', params: { tableId: order.tableId } });
    else showToast(result.error, 'error');
  };

  const confirmCancel = async () => {
    if (!cancelRequest) return;
    const { line, quantity, reason } = cancelRequest;
    setConfirmCancelOpen(false);
    const result = await cancelItems(orderId, line.id, quantity, reason);
    if (!result.ok) {
      haptics.error();
      showToast(result.error, 'error');
    } else if (result.value.status === 'CANCELLED') {
      showToast(
        t('Order {number} cancelled. Table {table} is available.', {
          number: formatOrderNumber(order.number),
          table: order.tableId,
        }),
        'info',
      );
      router.dismissTo('/tables');
    } else {
      showToast(t('{count} × {dish} cancelled.', { count: quantity, dish: orderedDishName(line) }), 'info');
    }
  };

  const openBill = () => router.push({ pathname: '/order/[id]/bill', params: { id: orderId } });

  const confirmReady = async () => {
    setReadyOpen(false);
    const result = await markReadyToBill(orderId);
    if (result.ok) {
      haptics.success();
      openBill();
    } else {
      haptics.error();
      showToast(result.error, 'error');
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={t('Order {number}', { number: formatOrderNumber(order.number) })}
        subtitle={
          active
            ? `${formatTime(order.createdAt)} · ${formatElapsed(order.createdAt, now)}`
            : t('{date} · Read-only', { date: formatDate(order.createdAt) })
        }
        onBack={onBack}
        right={
          <View style={styles.status}>
            <StatusBadge status={status} />
          </View>
        }
      />
      {active && (
        <OrderSteps current={order.status === 'BILLING' ? 'Pay' : order.status === 'READY' ? 'Bill' : 'Serve'} />
      )}
      <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
        <OrderFacts
          tableId={order.tableId}
          facts={[
            { label: t('Meal'), value: mealLabel(order.mealType) },
            { label: t('Guests'), value: String(order.guestCount) },
            { label: t('Waiter'), value: waiterName },
            order.closedAt === null
              ? { label: t('Ordered'), value: formatTime(order.createdAt) }
              : {
                  label: t(order.status === 'CANCELLED' ? 'Cancelled' : 'Completed'),
                  value: formatTime(order.closedAt),
                },
            ...(order.paymentMethod ? [{ label: t('Payment'), value: paymentLabel(order.paymentMethod) }] : []),
          ]}
        />

        {summary.activeQty > 0 && <DeliveryProgressCard summary={summary} />}

        {unsentQty > 0 && (
          <View style={styles.unsent}>
            <AppText variant="label" color="warning">
              {t('{items} in an unsent round', { items: plural(unsentQty, 'item') })}
            </AppText>
            <View style={styles.actions}>
              <SecondaryButton
                label={t('Discard')}
                tone="danger"
                size="compact"
                style={styles.fill}
                onPress={() => removeDraft(order.tableId)}
              />
              <PrimaryButton
                label={t('Review Items')}
                size="compact"
                style={styles.fill}
                onPress={() =>
                  router.push({ pathname: '/table/[tableId]/cart', params: { tableId: order.tableId } })
                }
              />
            </View>
          </View>
        )}

        {order.rounds.map((round) => (
          <RoundSection
            key={round.id}
            round={round}
            editable={editable}
            onToggleServed={toggleServed}
            onAdjust={adjust}
            onCancel={openCancel}
          />
        ))}

        <CancelledItems order={order} />

        <Card style={styles.total}>
          <View style={styles.fill}>
            <AppText variant="label">{t('Estimated total')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('{items} · Taxes not included', { items: plural(summary.activeQty, 'item') })}
            </AppText>
          </View>
          <MoneyText paise={summary.totalPaise} variant="amount" />
        </Card>
      </ScrollView>

      {active && (
        <BottomBar>
          <View style={styles.message} accessibilityLiveRegion="polite">
            {order.status === 'READY' || eligibility.eligible ? (
              <CircleCheck size={18} color={colors.success} />
            ) : (
              <Lock size={16} color={colors.textSecondary} />
            )}
            <AppText
              variant="label"
              color={order.status === 'READY' || eligibility.eligible ? 'success' : 'textSecondary'}
              style={styles.fill}>
              {order.status === 'READY'
                ? t('Marked as Ready to Bill.')
                : order.status === 'BILLING'
                  ? t('Billing started. Changes are locked.')
                  : eligibility.message}
            </AppText>
          </View>
          <View style={styles.actions}>
            {editable && (
              <SecondaryButton
                label={t('Add More Dishes')}
                icon={Plus}
                size="compact"
                style={[styles.addMore, styles.tall]}
                onPress={addMore}
              />
            )}
            {order.status === 'OPEN' ? (
              <PrimaryButton
                label={t('Ready to Bill')}
                icon={eligibility.eligible ? undefined : Lock}
                size="compact"
                disabled={!eligibility.eligible}
                accessibilityHint={eligibility.message}
                style={[styles.fill, styles.tall]}
                onPress={() => setReadyOpen(true)}
              />
            ) : (
              <PrimaryButton
                label={t(order.status === 'READY' ? 'Go to Bill' : 'Take Payment')}
                icon={ArrowRight}
                iconPosition="right"
                size="compact"
                style={[styles.fill, styles.tall]}
                onPress={openBill}
              />
            )}
          </View>
        </BottomBar>
      )}

      <CancelItemSheet
        line={orderLines(order).find((line) => line.id === cancelLineId)}
        visible={cancelOpen}
        onClose={closeCancel}
        onContinue={(request) => {
          setCancelOpen(false);
          setCancelRequest(request);
          setConfirmCancelOpen(true);
        }}
      />
      <ConfirmationDialog
        visible={confirmCancelOpen}
        title={t(cancelsWholeOrder ? 'Cancel the whole order?' : 'Cancel this item?')}
        message={
          cancelRequest === null
            ? ''
            : cancelsWholeOrder
              ? unsentQty > 0
                ? t(
                    'This is the last active item. The order will be closed, {items} discarded and table {table} released.',
                    { items: plural(unsentQty, 'unsent item'), table: order.tableId },
                  )
                : t('This is the last active item. The order will be closed and table {table} released.', {
                    table: order.tableId,
                  })
              : t('{count} × {dish} will be cancelled and removed from the total.', {
                  count: cancelRequest.quantity,
                  dish: orderedDishName(cancelRequest.line),
                })
        }
        confirmLabel={t(cancelsWholeOrder ? 'Cancel Order' : 'Cancel Item')}
        cancelLabel={t('Keep')}
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => void confirmCancel()}
      />
      <BottomSheet
        visible={readyOpen}
        onClose={closeReady}
        title={t('Mark as Ready to Bill?')}
        subtitle={t('Order {number} · Table {table}', {
          number: formatOrderNumber(order.number),
          table: order.tableId,
        })}>
        <SheetBody>
          <View style={styles.readyRow}>
            <AppText color="textSecondary">{t('{items} served', { items: plural(summary.servedQty, 'item') })}</AppText>
            <MoneyText paise={summary.totalPaise} variant="amount" />
          </View>
          <AppText color="textSecondary">
            {t('Demo Mode: the status changes on this device only. Nothing is sent to a billing counter.')}
          </AppText>
        </SheetBody>
        <SheetFooter>
          <PrimaryButton label={t('Mark Ready & Open Bill')} onPress={() => void confirmReady()} />
        </SheetFooter>
      </BottomSheet>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  status: { paddingRight: spacing.md },
  content: { padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.lg },
  unsent: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningBackground,
  },
  actions: { flexDirection: 'row', gap: spacing.md },
  addMore: { flex: 1.15 },
  tall: { minHeight: sizes.button },
  total: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  message: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  readyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
