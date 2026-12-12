import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { BottomBar } from '@/components/common/BottomBar';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { IconButton } from '@/components/common/IconButton';
import { Plus, ShoppingBag, Trash2 } from '@/components/common/icons';
import { MoneyText } from '@/components/common/MoneyText';
import { NoteInput } from '@/components/common/NoteInput';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { EmptyState } from '@/components/common/States';
import { SuccessAnimation } from '@/components/common/SuccessAnimation';
import { CartLineRow } from '@/components/menu/CartLineRow';
import { InstructionSheet, type InstructionTarget } from '@/components/menu/InstructionSheet';
import { OrderFacts } from '@/components/orders/OrderFacts';
import { OrderSteps } from '@/components/orders/OrderSteps';
import { setLineQuantity } from '@/features/cart/cartLogic';
import { mealLabel } from '@/features/menu/menuLogic';
import { submitDraft } from '@/features/orders/orderActions';
import { formatOrderNumber } from '@/features/orders/orderSelectors';
import { useCartSummary } from '@/hooks/useCartSummary';
import { useGoBack } from '@/hooks/useGoBack';
import { localName, plural, useT } from '@/i18n';
import { useCurrentWaiter } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrder } from '@/stores/orderStore';
import { showToast } from '@/stores/toastStore';
import { spacing } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

const SUCCESS_VISIBLE_MS = 850;

interface PlacedOrder {
  orderId: string;
  isNew: boolean;
  message: string;
}

export default function CartScreen() {
  const t = useT();
  const { tableId } = useLocalSearchParams<{ tableId: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const waiter = useCurrentWaiter();
  const { draft, lines, quantity, totalPaise } = useCartSummary(tableId);
  const order = useOrder(draft?.orderId ?? undefined);
  const updateItems = useCartStore((state) => state.updateItems);
  const setNote = useCartStore((state) => state.setNote);

  const [noteTarget, setNoteTarget] = useState<InstructionTarget | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  // State updates are too late to stop a second tap in the same frame.
  const submitLock = useRef(false);
  const closeNotes = useCallback(() => setNotesOpen(false), []);

  useEffect(() => {
    if (!placed) return;
    const timer = setTimeout(() => {
      const details = { pathname: '/order/[id]', params: { id: placed.orderId } } as const;
      if (placed.isNew) {
        // Leaves only the table dashboard behind the new order.
        router.dismissAll();
        router.push(details);
      } else {
        router.dismissTo(details);
      }
    }, SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [placed, router]);

  const placeOrder = async () => {
    if (submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    const result = await submitDraft(tableId);
    if (result.ok) {
      haptics.success();
      const { order: saved, roundNumber } = result.value;
      setPlaced({
        orderId: saved.id,
        isNew: roundNumber === 1,
        message:
          roundNumber === 1
            ? t('Order placed successfully — Demo Mode.')
            : t('Round {round} added to order {number} — Demo Mode.', {
                round: roundNumber,
                number: formatOrderNumber(saved.number),
              }),
      });
      return;
    }
    haptics.error();
    showToast(result.error, 'error');
    submitLock.current = false;
    setSubmitting(false);
  };

  if (submitting && !draft) {
    return (
      <ScreenContainer style={styles.success}>
        <SuccessAnimation />
        <AppText variant="section" align="center" accessibilityLiveRegion="assertive" style={styles.successText}>
          {placed?.message ?? ' '}
        </AppText>
      </ScreenContainer>
    );
  }

  if (!draft || lines.length === 0) {
    return (
      <ScreenContainer>
        <AppHeader title={t('Review Order')} subtitle={t('Table {table}', { table: tableId })} onBack={goBack} />
        <EmptyState
          icon={ShoppingBag}
          title={t('The cart is empty')}
          message={t('Add dishes from the menu to place an order.')}
          action={
            draft
              ? { label: t('Back to menu'), onPress: goBack }
              : { label: t('Go to tables'), onPress: () => router.dismissTo('/tables') }
          }
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <AppHeader
        title={t('Review Order')}
        subtitle={
          order &&
          t('Order {number} · Round {round}', {
            number: formatOrderNumber(order.number),
            round: order.rounds.length + 1,
          })
        }
        onBack={goBack}
        right={<IconButton icon={Trash2} label={t('Clear cart')} onPress={() => setConfirmClear(true)} />}
      />
      <OrderSteps current="Order" />
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScrollView style={styles.fill} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <OrderFacts
            tableId={tableId}
            facts={[
              { label: t('Meal'), value: mealLabel(draft.mealType) },
              { label: t('Guests'), value: String(draft.guestCount) },
              { label: t('Waiter'), value: waiter ? localName(waiter) : '' },
              { label: t('Service'), value: t('Dine-in') },
            ]}
          />

          <Card style={styles.lines}>
            {lines.map((line, index) => (
              <CartLineRow
                key={line.item.id}
                line={line}
                isLast={index === lines.length - 1}
                onChangeQuantity={(next) => {
                  haptics.tap();
                  updateItems(tableId, (items) => setLineQuantity(items, line.item.id, next));
                }}
                onEditNotes={() => {
                  setNoteTarget({ dish: line.dish, lineId: line.item.id });
                  setNotesOpen(true);
                }}
              />
            ))}
          </Card>

          <SecondaryButton label={t('Add More Dishes')} icon={Plus} onPress={goBack} />

          <View style={styles.note}>
            <AppText variant="label">{t('Order note (optional)')}</AppText>
            <NoteInput
              value={draft.note}
              onChangeText={(note) => setNote(tableId, note)}
              placeholder={t('For example, serve starters first')}
              label={t('Order note')}
            />
          </View>
        </ScrollView>

        <BottomBar>
          <View style={styles.total}>
            <View style={styles.fill}>
              <AppText variant="label">{t('Estimated total')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('{items} · Taxes not included', { items: plural(quantity, 'item') })}
              </AppText>
            </View>
            <MoneyText paise={totalPaise} variant="amount" />
          </View>
          <PrimaryButton label={t('Place Order')} loading={submitting} onPress={() => void placeOrder()} />
        </BottomBar>
      </KeyboardAvoidingView>

      <InstructionSheet tableId={tableId} target={noteTarget} visible={notesOpen} onClose={closeNotes} />
      <ConfirmationDialog
        visible={confirmClear}
        title={t('Clear this cart?')}
        message={t('{items} will be removed from the draft for table {table}.', {
          items: plural(quantity, 'item'),
          table: tableId,
        })}
        confirmLabel={t('Clear Cart')}
        tone="danger"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          updateItems(tableId, () => []);
          setNote(tableId, '');
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.lg },
  lines: { paddingVertical: spacing.xs },
  note: { gap: spacing.sm },
  total: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  successText: { maxWidth: 270 },
  success: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.xl },
});
