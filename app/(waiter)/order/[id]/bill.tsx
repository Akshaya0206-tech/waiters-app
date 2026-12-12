import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { BottomBar } from '@/components/common/BottomBar';
import { PrimaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DemoPill } from '@/components/common/DemoPill';
import { IconButton } from '@/components/common/IconButton';
import { Check, LayoutGrid, Lock } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { ErrorState } from '@/components/common/States';
import { OrderSteps } from '@/components/orders/OrderSteps';
import {
  simulateBillCompleted,
  simulateBillingStarted,
} from '@/features/billing-simulation/billingSimulationActions';
import { PaymentOptions } from '@/features/billing-simulation/PaymentOptions';
import { orderedDishName } from '@/features/menu/menuLogic';
import { billItems, summarizeOrder } from '@/features/orders/orderLogic';
import { formatOrderNumber } from '@/features/orders/orderSelectors';
import { useGoBack } from '@/hooks/useGoBack';
import { plural, useT, type MessageKey } from '@/i18n';
import { useOrder } from '@/stores/orderStore';
import { showToast } from '@/stores/toastStore';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import type { Order, PaymentMethod, Result } from '@/types';
import { haptics } from '@/utils/haptics';
import { formatMoney } from '@/utils/money';

const receivedText = {
  CASH: '{amount} received in cash',
  GPAY: '{amount} received by GPay',
  CARD: '{amount} paid by card',
} as const satisfies Record<PaymentMethod, MessageKey>;

/** PROTOTYPE ONLY. Plays the part of the billing counter: bill, payment, close. */
export default function BillScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const order = useOrder(id);

  // Completing the bill lands here too, so closing an order always ends on its confirmation.
  if (order?.status === 'BILLED') return <Redirect href={{ pathname: '/order/[id]/complete', params: { id } }} />;
  if (order?.status !== 'READY' && order?.status !== 'BILLING') {
    return (
      <ErrorState
        title={t('No bill for this order')}
        message={t(order ? 'Mark the order Ready to Bill first.' : 'This order no longer exists.')}
        action={
          order
            ? { label: t('View Order'), onPress: () => router.dismissTo({ pathname: '/order/[id]', params: { id } }) }
            : { label: t('Go to tables'), onPress: () => router.dismissTo('/tables') }
        }
      />
    );
  }
  return <Bill order={order} />;
}

function Bill({ order }: { order: Order }) {
  const t = useT();
  const router = useRouter();
  const goBack = useGoBack({ pathname: '/order/[id]', params: { id: order.id } });
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>();
  const [received, setReceived] = useState(false);

  const summary = summarizeOrder(order);
  const isBilling = order.status === 'BILLING';
  const receivedLabel = method && t(receivedText[method], { amount: formatMoney(summary.totalPaise) });

  const run = async (action: () => Promise<Result<Order>>) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (result.ok) {
      haptics.success();
    } else {
      haptics.error();
      showToast(result.error, 'error');
    }
  };

  const chooseMethod = (next: PaymentMethod) => {
    haptics.select();
    if (next === method) return;
    setMethod(next);
    // The confirmation belongs to one method, so it never carries over.
    setReceived(false);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={t('Bill · Table {table}', { table: order.tableId })}
        subtitle={t('Order {number}', { number: formatOrderNumber(order.number) })}
        onBack={goBack}
        right={
          <View style={styles.headerRight}>
            <DemoPill label="Demo" />
            <IconButton icon={LayoutGrid} label={t('All tables')} active onPress={() => router.dismissTo('/tables')} />
          </View>
        }
      />
      <OrderSteps current={isBilling ? 'Pay' : 'Bill'} />
      {/* The key returns to the top when billing starts, where payment appears. */}
      <ScrollView key={order.status} style={styles.fill} contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.fill}>
              <AppText variant="label">{t('Estimated total')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('{items} · Taxes not included', { items: plural(summary.activeQty, 'item') })}
              </AppText>
            </View>
            <MoneyText paise={summary.totalPaise} variant="amount" />
          </View>
          {isBilling && (
            <PaymentOptions
              order={order}
              totalPaise={summary.totalPaise}
              selected={method}
              onSelect={chooseMethod}
            />
          )}
        </Card>

        <Card style={styles.card}>
          {billItems(order).map((item) => (
            <View key={item.key} style={styles.row}>
              <AppText variant="label" color="textSecondary" style={styles.quantity}>
                {item.quantity} ×
              </AppText>
              <AppText style={styles.fill}>{orderedDishName(item)}</AppText>
              <MoneyText paise={item.amountPaise} />
            </View>
          ))}
        </Card>
      </ScrollView>

      <BottomBar>
        {!isBilling && (
          <>
            <View style={styles.message}>
              <Lock size={16} color={colors.textSecondary} />
              <AppText variant="caption" color="textSecondary" style={styles.fill}>
                {t('Starting the bill locks the order. No billing system is connected.')}
              </AppText>
            </View>
            <PrimaryButton
              label={t('Start Billing')}
              loading={busy}
              onPress={() => void run(() => simulateBillingStarted(order.id))}
            />
          </>
        )}
        {isBilling && (
          <>
            {receivedLabel ? (
              <Pressable
                onPress={() => {
                  haptics.select();
                  setReceived(!received);
                }}
                accessibilityRole="checkbox"
                accessibilityLabel={receivedLabel}
                accessibilityState={{ checked: received }}
                style={styles.confirm}>
                <View style={[styles.checkbox, received && styles.checked]}>
                  {received && <Check size={18} color={colors.textOnPrimary} strokeWidth={3.25} />}
                </View>
                <AppText variant="label" style={styles.fill}>
                  {receivedLabel}
                </AppText>
              </Pressable>
            ) : (
              <AppText variant="label" color="textSecondary">
                {t('Choose how the customer is paying.')}
              </AppText>
            )}
            <PrimaryButton
              label={t('Complete Bill & Close Order')}
              disabled={!method || !received}
              loading={busy}
              accessibilityHint={
                received ? undefined : t('Choose a payment method and confirm the payment first.')
              }
              onPress={() => method && void run(() => simulateBillCompleted(order.id, method))}
            />
          </>
        )}
      </BottomBar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  content: { padding: spacing.lg, paddingTop: 0, gap: spacing.lg },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  quantity: { minWidth: 32 },
  message: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  confirm: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: sizes.touch },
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
});
