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
import { mealLabel } from '@/features/menu/menuLogic';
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
import { displayStatus, formatOrderNumber, paymentLabels } from '@/features/orders/orderSelectors';
import { useGoBack } from '@/hooks/useGoBack';
import { useNow } from '@/hooks/useNow';
import { useWaiterName } from '@/stores/authStore';
import { useCartStore, useDraft } from '@/stores/cartStore';
import { useOrder } from '@/stores/orderStore';
import { showToast } from '@/stores/toastStore';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import type { Order, Result } from '@/types';
import { haptics } from '@/utils/haptics';
import { plural } from '@/utils/text';
import { formatDate, formatElapsed, formatTime } from '@/utils/time';

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const order = useOrder(id);

  if (!order) {
    return (
      <ScreenContainer>
        <AppHeader title="Order" onBack={goBack} />
        <EmptyState
          icon={ClipboardList}
          title="Order not found"
          message="It may have been removed when the demo data was reset."
          action={{ label: 'Go to tables', onPress: () => router.dismissTo('/tables') }}
        />
      </ScreenContainer>
    );
  }
  return <OrderDetails order={order} onBack={goBack} />;
}

function OrderDetails({ order, onBack }: { order: Order; onBack: () => void }) {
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
      showToast(`Order ${formatOrderNumber(order.number)} cancelled. Table ${order.tableId} is available.`, 'info');
      router.dismissTo('/tables');
    } else {
      showToast(`${quantity} × ${line.name} cancelled.`, 'info');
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
        title={`Order ${formatOrderNumber(order.number)}`}
        subtitle={
          active
            ? `${formatTime(order.createdAt)} · ${formatElapsed(order.createdAt, now)}`
            : `${formatDate(order.createdAt)} · Read-only`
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
            { label: 'Meal', value: mealLabel(order.mealType) },
            { label: 'Guests', value: String(order.guestCount) },
            { label: 'Waiter', value: waiterName },
            order.closedAt === null
              ? { label: 'Ordered', value: formatTime(order.createdAt) }
              : {
                  label: order.status === 'CANCELLED' ? 'Cancelled' : 'Completed',
                  value: formatTime(order.closedAt),
                },
            ...(order.paymentMethod ? [{ label: 'Payment', value: paymentLabels[order.paymentMethod] }] : []),
          ]}
        />

        {summary.activeQty > 0 && <DeliveryProgressCard summary={summary} />}

        {unsentQty > 0 && (
          <View style={styles.unsent}>
            <AppText variant="label" color="warning">
              {plural(unsentQty, 'item')} in an unsent round
            </AppText>
            <View style={styles.actions}>
              <SecondaryButton
                label="Discard"
                tone="danger"
                size="compact"
                style={styles.fill}
                onPress={() => removeDraft(order.tableId)}
              />
              <PrimaryButton
                label="Review Items"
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
            <AppText variant="label">Estimated total</AppText>
            <AppText variant="caption" color="textSecondary">
              {plural(summary.activeQty, 'item')} · Taxes not included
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
                ? 'Marked as Ready to Bill.'
                : order.status === 'BILLING'
                  ? 'Billing started. Changes are locked.'
                  : eligibility.message}
            </AppText>
          </View>
          <View style={styles.actions}>
            {editable && (
              <SecondaryButton
                label="Add More Dishes"
                icon={Plus}
                size="compact"
                style={[styles.addMore, styles.tall]}
                onPress={addMore}
              />
            )}
            {order.status === 'OPEN' ? (
              <PrimaryButton
                label="Ready to Bill"
                icon={eligibility.eligible ? undefined : Lock}
                size="compact"
                disabled={!eligibility.eligible}
                accessibilityHint={eligibility.message}
                style={[styles.fill, styles.tall]}
                onPress={() => setReadyOpen(true)}
              />
            ) : (
              <PrimaryButton
                label={order.status === 'READY' ? 'Go to Bill' : 'Take Payment'}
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
        title={cancelsWholeOrder ? 'Cancel the whole order?' : 'Cancel this item?'}
        message={
          cancelRequest === null
            ? ''
            : cancelsWholeOrder
              ? `This is the last active item. The order will be closed${
                  unsentQty > 0 ? `, ${plural(unsentQty, 'unsent item')} discarded` : ''
                } and table ${order.tableId} released.`
              : `${cancelRequest.quantity} × ${cancelRequest.line.name} will be cancelled and removed from the total.`
        }
        confirmLabel={cancelsWholeOrder ? 'Cancel Order' : 'Cancel Item'}
        cancelLabel="Keep"
        tone="danger"
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => void confirmCancel()}
      />
      <BottomSheet
        visible={readyOpen}
        onClose={closeReady}
        title="Mark as Ready to Bill?"
        subtitle={`Order ${formatOrderNumber(order.number)} · Table ${order.tableId}`}>
        <SheetBody>
          <View style={styles.readyRow}>
            <AppText color="textSecondary">{plural(summary.servedQty, 'item')} served</AppText>
            <MoneyText paise={summary.totalPaise} variant="amount" />
          </View>
          <AppText color="textSecondary">
            Demo Mode: the status changes on this device only. Nothing is sent to a billing counter.
          </AppText>
        </SheetBody>
        <SheetFooter>
          <PrimaryButton label="Mark Ready & Open Bill" onPress={() => void confirmReady()} />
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
