/**
 * Pure order rules. Every transition returns a new order or throws an
 * `OrderRuleError` whose message is safe to show to the waiter.
 */
import { orderedDishName } from '@/features/menu/menuLogic';
import { plural, t } from '@/i18n';
import type {
  CancellationReason,
  DeliveryStatus,
  DishInstructions,
  MealType,
  Order,
  OrderLine,
  OrderRound,
  Paise,
  PaymentMethod,
} from '@/types';
import { createId } from '@/utils/id';

export class OrderRuleError extends Error {
  override name = 'OrderRuleError';
}

export interface RoundLineInput {
  menuItemId: string;
  code: string;
  name: string;
  isVeg: boolean;
  unitPricePaise: Paise;
  quantity: number;
  instructions: DishInstructions;
}

export interface RoundInput {
  draftId: string;
  waiterId: string;
  note: string;
  lines: RoundLineInput[];
}

export interface NewOrderInput extends RoundInput {
  number: number;
  tableId: string;
  mealType: MealType;
  guestCount: number;
}

// --- Derived quantities -----------------------------------------------------

export const cancelledQty = (line: OrderLine) =>
  line.cancellations.reduce((sum, event) => sum + event.quantity, 0);

export const activeQty = (line: OrderLine) => line.orderedQty - cancelledQty(line);

export const pendingQty = (line: OrderLine) => activeQty(line) - line.deliveredQty;

export function deliveryStatus(line: OrderLine): DeliveryStatus {
  if (activeQty(line) === 0) return 'CANCELLED';
  if (line.deliveredQty === 0) return 'PENDING';
  return pendingQty(line) === 0 ? 'SERVED' : 'PARTIAL';
}

/** When portions were last served. Corrections do not count as deliveries. */
export function lastDeliveredAt(line: OrderLine): number | null {
  if (line.deliveredQty === 0) return null;
  return line.deliveries.filter((event) => event.delta > 0).at(-1)?.at ?? null;
}

export const orderLines = (order: Order): OrderLine[] => order.rounds.flatMap((round) => round.lines);

export interface OrderSummary {
  orderedQty: number;
  activeQty: number;
  servedQty: number;
  pendingQty: number;
  cancelledQty: number;
  /** Served share of the active quantity, 0 to 1. */
  progress: number;
  totalPaise: Paise;
}

export function summarizeOrder(order: Order): OrderSummary {
  const summary: OrderSummary = {
    orderedQty: 0,
    activeQty: 0,
    servedQty: 0,
    pendingQty: 0,
    cancelledQty: 0,
    progress: 0,
    totalPaise: 0,
  };
  for (const line of orderLines(order)) {
    const active = activeQty(line);
    summary.orderedQty += line.orderedQty;
    summary.activeQty += active;
    summary.servedQty += line.deliveredQty;
    summary.pendingQty += active - line.deliveredQty;
    summary.cancelledQty += line.orderedQty - active;
    summary.totalPaise += active * line.unitPricePaise;
  }
  summary.progress = summary.activeQty === 0 ? 0 : summary.servedQty / summary.activeQty;
  return summary;
}

export interface BillItem {
  key: string;
  menuItemId: string;
  name: string;
  quantity: number;
  amountPaise: Paise;
}

/** Active dishes of all rounds, with the same dish at the same price combined. */
export function billItems(order: Order): BillItem[] {
  const items = new Map<string, BillItem>();
  for (const line of orderLines(order)) {
    const quantity = activeQty(line);
    if (quantity === 0) continue;
    const key = `${line.menuItemId}@${line.unitPricePaise}`;
    const item = items.get(key) ?? { key, menuItemId: line.menuItemId, name: line.name, quantity: 0, amountPaise: 0 };
    item.quantity += quantity;
    item.amountPaise += quantity * line.unitPricePaise;
    items.set(key, item);
  }
  return [...items.values()];
}

export const isActiveOrder = (order: Order) =>
  order.status === 'OPEN' || order.status === 'READY' || order.status === 'BILLING';

/** Dishes may change until billing starts. */
export const isEditableOrder = (order: Order) => order.status === 'OPEN' || order.status === 'READY';

// --- Billing eligibility ----------------------------------------------------

export interface BillingEligibility {
  eligible: boolean;
  message: string;
}

export function billingEligibility(order: Order, unsubmittedQty: number): BillingEligibility {
  if (order.status === 'BILLING') return { eligible: false, message: t('Billing has already started.') };
  if (!isEditableOrder(order)) return { eligible: false, message: t('This order is closed.') };
  const { activeQty: active, pendingQty: pending } = summarizeOrder(order);
  if (active === 0) return { eligible: false, message: t('This order has no active dishes.') };
  if (pending > 0) {
    return { eligible: false, message: t('{items} remaining before billing.', { items: plural(pending, 'item') }) };
  }
  if (unsubmittedQty > 0) {
    return {
      eligible: false,
      message: t('Place or discard {items} before billing.', { items: plural(unsubmittedQty, 'unsent item') }),
    };
  }
  return { eligible: true, message: t('All dishes have been served.') };
}

// --- Transitions ------------------------------------------------------------

function assertEditable(order: Order) {
  if (order.status === 'BILLING') {
    throw new OrderRuleError(t('Billing has started. This order can no longer be changed.'));
  }
  if (!isEditableOrder(order)) throw new OrderRuleError(t('This order is closed and cannot be changed.'));
}

function createRound(input: RoundInput, number: number, now: number): OrderRound {
  const invalid = input.lines.some((line) => !Number.isInteger(line.quantity) || line.quantity < 1);
  if (input.lines.length === 0 || invalid) {
    throw new OrderRuleError(t('Add at least one dish before placing the order.'));
  }
  return {
    id: createId('round'),
    number,
    draftId: input.draftId,
    waiterId: input.waiterId,
    placedAt: now,
    note: input.note.trim(),
    lines: input.lines.map(({ quantity, ...dish }) => ({
      ...dish,
      id: createId('line'),
      orderedQty: quantity,
      deliveredQty: 0,
      deliveries: [],
      cancellations: [],
    })),
  };
}

export function createOrder(input: NewOrderInput, now: number): Order {
  return {
    id: createId('order'),
    number: input.number,
    tableId: input.tableId,
    waiterId: input.waiterId,
    mealType: input.mealType,
    guestCount: input.guestCount,
    status: 'OPEN',
    createdAt: now,
    readyAt: null,
    billingStartedAt: null,
    closedAt: null,
    rounds: [createRound(input, 1, now)],
  };
}

/** Adds a round. A READY order reopens because it has pending dishes again. */
export function addRound(order: Order, input: RoundInput, now: number): Order {
  assertEditable(order);
  if (order.rounds.some((round) => round.draftId === input.draftId)) {
    throw new OrderRuleError(t('These items have already been added.'));
  }
  return {
    ...order,
    status: 'OPEN',
    readyAt: null,
    rounds: [...order.rounds, createRound(input, order.rounds.length + 1, now)],
  };
}

function updateLine(order: Order, lineId: string, change: (line: OrderLine) => OrderLine): Order {
  if (!orderLines(order).some((line) => line.id === lineId)) {
    throw new OrderRuleError(t('This dish is no longer part of the order.'));
  }
  return {
    ...order,
    rounds: order.rounds.map((round) => ({
      ...round,
      lines: round.lines.map((line) => (line.id === lineId ? change(line) : line)),
    })),
  };
}

export interface DeliveryInput {
  lineId: string;
  deliveredQty: number;
  waiterId: string;
}

export function setDeliveredQty(order: Order, input: DeliveryInput, now: number): Order {
  assertEditable(order);
  const next = updateLine(order, input.lineId, (line) => {
    if (!Number.isInteger(input.deliveredQty) || input.deliveredQty < 0) {
      throw new OrderRuleError(t('Served quantity cannot be negative.'));
    }
    if (input.deliveredQty > activeQty(line)) {
      throw new OrderRuleError(
        t('Only {count} × {dish} can be served.', { count: activeQty(line), dish: orderedDishName(line) }),
      );
    }
    const delta = input.deliveredQty - line.deliveredQty;
    if (delta === 0) return line;
    return {
      ...line,
      deliveredQty: input.deliveredQty,
      deliveries: [...line.deliveries, { id: createId('delivery'), at: now, waiterId: input.waiterId, delta }],
    };
  });
  // Taking back a served dish makes a READY order ineligible, so it reopens.
  return next.status === 'READY' && summarizeOrder(next).pendingQty > 0
    ? { ...next, status: 'OPEN', readyAt: null }
    : next;
}

export interface CancellationInput {
  lineId: string;
  quantity: number;
  reason: CancellationReason;
  waiterId: string;
}

/** Cancels unserved portions. Cancelling the last active dish closes the order. */
export function cancelLineQty(order: Order, input: CancellationInput, now: number): Order {
  assertEditable(order);
  const next = updateLine(order, input.lineId, (line) => {
    if (!Number.isInteger(input.quantity) || input.quantity < 1) {
      throw new OrderRuleError(t('Choose at least one item to cancel.'));
    }
    if (input.quantity > pendingQty(line)) {
      throw new OrderRuleError(t('Dishes that were already served cannot be cancelled.'));
    }
    const { quantity, reason, waiterId } = input;
    return {
      ...line,
      cancellations: [...line.cancellations, { id: createId('cancel'), at: now, waiterId, quantity, reason }],
    };
  });
  return summarizeOrder(next).activeQty === 0 ? { ...next, status: 'CANCELLED', closedAt: now } : next;
}

export function markReadyToBill(order: Order, unsubmittedQty: number, now: number): Order {
  if (order.status === 'READY') throw new OrderRuleError(t('This order is already marked Ready to Bill.'));
  const eligibility = billingEligibility(order, unsubmittedQty);
  if (!eligibility.eligible) throw new OrderRuleError(eligibility.message);
  return { ...order, status: 'READY', readyAt: now };
}

export function startBilling(order: Order, unsubmittedQty: number, now: number): Order {
  if (order.status !== 'READY') throw new OrderRuleError(t('Mark the order Ready to Bill first.'));
  const eligibility = billingEligibility(order, unsubmittedQty);
  if (!eligibility.eligible) throw new OrderRuleError(eligibility.message);
  return { ...order, status: 'BILLING', billingStartedAt: now };
}

export function completeBilling(order: Order, paymentMethod: PaymentMethod, now: number): Order {
  if (order.status !== 'BILLING') throw new OrderRuleError(t('Billing has not started for this order.'));
  return {
    ...order,
    status: 'BILLED',
    closedAt: now,
    paymentMethod,
    cleaningStartedAt: null,
    tableReleasedAt: null,
  };
}

/** Paid, but the table has not been cleaned and released yet. */
export const awaitsTableRelease = (order: Order) => order.status === 'BILLED' && order.tableReleasedAt === null;

/** Whether the order keeps its table from being used for new guests. */
export const holdsTable = (order: Order) => isActiveOrder(order) || awaitsTableRelease(order);

/** Repeating either step changes nothing, so a double tap is harmless. */
export function startCleaning(order: Order, now: number): Order {
  if (order.status !== 'BILLED') throw new OrderRuleError(t('Complete the bill before cleaning the table.'));
  if (!awaitsTableRelease(order) || order.cleaningStartedAt) return order;
  return { ...order, cleaningStartedAt: now };
}

export function releaseTable(order: Order, now: number): Order {
  if (!awaitsTableRelease(order)) return order;
  if (!order.cleaningStartedAt) throw new OrderRuleError(t('Clean the table before making it available.'));
  return { ...order, tableReleasedAt: now };
}
