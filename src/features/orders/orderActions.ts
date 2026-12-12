/** Order use cases: read the latest state, call the service, save the result. */
import { cartQuantity, resolveCart, splitItemsByMeal, validateCart } from '@/features/cart/cartLogic';
import { t } from '@/i18n';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useMenuStore } from '@/stores/menuStore';
import { useOrderStore } from '@/stores/orderStore';
import { useTableStore } from '@/stores/tableStore';
import type { CancellationReason, MealType, Order, OrderLine, Result } from '@/types';
import { createId } from '@/utils/id';
import { activeQty, isActiveOrder, isEditableOrder, orderLines, OrderRuleError, type RoundInput } from './orderLogic';
import { findOrderHoldingTable, nextOrderNumber } from './orderSelectors';
import { runExclusive } from './runExclusive';

export function requireWaiterId(): string {
  const session = useAuthStore.getState().session;
  if (!session) throw new OrderRuleError(t('Sign in again to continue.'));
  return session.waiterId;
}

export function requireOrder(orderId: string): Order {
  const order = useOrderStore.getState().orders.find((candidate) => candidate.id === orderId);
  if (!order) throw new OrderRuleError(t('This order could not be found.'));
  return order;
}

export const unsubmittedQtyForOrder = (order: Order): number => {
  const draft = useCartStore.getState().drafts[order.tableId];
  return draft?.orderId === order.id ? cartQuantity(draft) : 0;
};

function tableBlockedReason(orders: Order[], tableId: string): string | undefined {
  const order = findOrderHoldingTable(orders, tableId);
  if (!order) return undefined;
  return isActiveOrder(order)
    ? t('{table} already has an active order.', { table: tableId })
    : t('{table} must be cleaned and marked available first.', { table: tableId });
}

// --- Drafts -----------------------------------------------------------------

/**
 * Opens (or resumes) the draft for an available table. The table itself stays
 * available until the first order is placed.
 */
export function startDraft(input: { tableId: string; mealType: MealType; guestCount: number }): Result {
  const { tableId, mealType } = input;
  const table = useTableStore.getState().tables.find((candidate) => candidate.id === tableId);
  if (!table) return { ok: false, error: t('This table could not be found.') };
  const blocked = tableBlockedReason(useOrderStore.getState().orders, tableId);
  if (blocked) return { ok: false, error: blocked };
  const existing = useCartStore.getState().drafts[tableId];
  const resumable = existing?.orderId === null ? existing : undefined;
  useCartStore.getState().saveDraft({
    id: resumable?.id ?? createId('draft'),
    tableId,
    orderId: null,
    mealType,
    guestCount: Math.min(table.seats, Math.max(1, Math.trunc(input.guestCount))),
    items: splitItemsByMeal(resumable?.items ?? [], useMenuStore.getState().items, mealType).kept,
    note: resumable?.note ?? '',
    updatedAt: Date.now(),
  });
  return { ok: true, value: undefined };
}

/** Opens (or resumes) the draft for another round of an existing order. */
export function startAdditionalDraft(orderId: string): Result {
  const order = useOrderStore.getState().orders.find((candidate) => candidate.id === orderId);
  if (!order || !isEditableOrder(order)) {
    return { ok: false, error: t('Dishes can no longer be added to this order.') };
  }
  if (useCartStore.getState().drafts[order.tableId]?.orderId !== order.id) {
    useCartStore.getState().saveDraft({
      id: createId('draft'),
      tableId: order.tableId,
      orderId: order.id,
      mealType: order.mealType,
      guestCount: order.guestCount,
      items: [],
      note: '',
      updatedAt: Date.now(),
    });
  }
  return { ok: true, value: undefined };
}

/** Places a draft as a new order, or as the next round of its existing order. */
export function submitDraft(tableId: string): Promise<Result<{ order: Order; roundNumber: number }>> {
  return runExclusive(async () => {
    const draft = useCartStore.getState().drafts[tableId];
    if (!draft) throw new OrderRuleError(t('This order has already been placed.'));
    const menu = useMenuStore.getState().items;
    const problem = validateCart(draft, menu);
    if (problem) throw new OrderRuleError(problem);

    const round: RoundInput = {
      draftId: draft.id,
      waiterId: requireWaiterId(),
      note: draft.note,
      lines: resolveCart(draft.items, menu).map(({ item, dish }) => ({
        menuItemId: dish.id,
        code: dish.code,
        name: dish.name,
        isVeg: dish.isVeg,
        unitPricePaise: dish.pricePaise,
        quantity: item.quantity,
        instructions: item.instructions,
      })),
    };

    let order: Order;
    if (draft.orderId) {
      order = await services.orders.addRound(requireOrder(draft.orderId), round);
    } else {
      const { orders } = useOrderStore.getState();
      const blocked = tableBlockedReason(orders, tableId);
      if (blocked) throw new OrderRuleError(blocked);
      order = await services.orders.createOrder({
        ...round,
        number: nextOrderNumber(orders),
        tableId,
        mealType: draft.mealType,
        guestCount: draft.guestCount,
      });
    }

    // Saved before the draft is cleared. If the app stops in between, bootstrap
    // recognises the draft ID on the round and discards the leftover draft.
    useOrderStore.getState().saveOrder(order);
    useCartStore.getState().removeDraft(tableId);
    return { order, roundNumber: order.rounds.length };
  });
}

// --- Placed orders ----------------------------------------------------------

function changeDelivery(orderId: string, lineId: string, target: (line: OrderLine) => number) {
  return runExclusive(async () => {
    const order = requireOrder(orderId);
    const line = orderLines(order).find((candidate) => candidate.id === lineId);
    if (!line) throw new OrderRuleError(t('This dish is no longer part of the order.'));
    const updated = await services.orders.updateDelivery(order, {
      lineId,
      deliveredQty: target(line),
      waiterId: requireWaiterId(),
    });
    useOrderStore.getState().saveOrder(updated);
    return updated;
  });
}

/** Steps the served quantity, staying between zero and the active quantity. */
export const adjustDelivered = (orderId: string, lineId: string, delta: 1 | -1) =>
  changeDelivery(orderId, lineId, (line) => Math.min(activeQty(line), Math.max(0, line.deliveredQty + delta)));

/** Checkbox behaviour: serve everything that is left, or undo the line. */
export const setLineServed = (orderId: string, lineId: string, served: boolean) =>
  changeDelivery(orderId, lineId, (line) => (served ? activeQty(line) : 0));

export function cancelItems(orderId: string, lineId: string, quantity: number, reason: CancellationReason) {
  return runExclusive(async () => {
    const updated = await services.orders.cancelItems(requireOrder(orderId), {
      lineId,
      quantity,
      reason,
      waiterId: requireWaiterId(),
    });
    useOrderStore.getState().saveOrder(updated);
    if (updated.status === 'CANCELLED') useCartStore.getState().removeDraft(updated.tableId);
    return updated;
  });
}

export function markReadyToBill(orderId: string) {
  return runExclusive(async () => {
    const order = requireOrder(orderId);
    const updated = await services.orders.markReadyToBill(order, unsubmittedQtyForOrder(order));
    useOrderStore.getState().saveOrder(updated);
    return updated;
  });
}
