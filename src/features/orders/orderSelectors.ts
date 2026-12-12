import { t, type PlainKey } from '@/i18n';
import type { CancellationReason, Order, PaymentMethod } from '@/types';
import { daysAgo } from '@/utils/time';
import { holdsTable, isActiveOrder, summarizeOrder } from './orderLogic';

export const formatOrderNumber = (number: number) => `#${String(number).padStart(4, '0')}`;

export const CANCELLATION_REASONS: { id: CancellationReason; label: PlainKey }[] = [
  { id: 'CUSTOMER_CHANGED_MIND', label: 'Customer changed mind' },
  { id: 'ITEM_UNAVAILABLE', label: 'Item unavailable' },
  { id: 'INCORRECT_ORDER', label: 'Incorrect order' },
  { id: 'OTHER', label: 'Other' },
];

export const cancellationLabel = (reason: CancellationReason) =>
  t(CANCELLATION_REASONS.find((entry) => entry.id === reason)?.label ?? 'Other');

const paymentLabels: Record<PaymentMethod, PlainKey> = { CASH: 'Cash', GPAY: 'GPay', CARD: 'Card' };
export const paymentLabel = (method: PaymentMethod) => t(paymentLabels[method]);

/** What the waiter sees. Serving progress is derived, never stored on the order. */
export type DisplayStatus = 'PENDING' | 'SERVING' | 'READY' | 'BILLING' | 'COMPLETED' | 'CANCELLED';

export function displayStatus(order: Order): DisplayStatus {
  switch (order.status) {
    case 'OPEN':
      return summarizeOrder(order).servedQty > 0 ? 'SERVING' : 'PENDING';
    case 'BILLED':
      return 'COMPLETED';
    default:
      return order.status;
  }
}

/** The order occupying a table, including a paid one whose table is not cleaned yet. */
export const findOrderHoldingTable = (orders: Order[], tableId: string) =>
  orders.find((order) => order.tableId === tableId && holdsTable(order));

export const nextOrderNumber = (orders: Order[]) =>
  orders.reduce((max, order) => Math.max(max, order.number), 0) + 1;

export type ActiveFilter = 'ALL' | 'PENDING' | 'SERVING' | 'READY' | 'BILLING';

const STATUS_RANK: Record<DisplayStatus, number> = {
  PENDING: 0,
  SERVING: 1,
  READY: 2,
  BILLING: 3,
  COMPLETED: 4,
  CANCELLED: 5,
};

/** A waiter's active orders: unserved first, with the longest wait on top. */
export function selectActiveOrders(orders: Order[], waiterId: string, filter: ActiveFilter = 'ALL'): Order[] {
  return orders
    .filter((order) => order.waiterId === waiterId && isActiveOrder(order))
    .map((order) => ({ order, status: displayStatus(order) }))
    .filter(({ status }) => filter === 'ALL' || status === filter)
    .sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.order.createdAt - b.order.createdAt)
    .map(({ order }) => order);
}

export type HistoryFilter = 'TODAY' | 'YESTERDAY' | 'ALL' | 'COMPLETED' | 'CANCELLED';

/** Matches "T05", "t5", "5", "#0042" and "42". */
function matchesSearch(order: Order, search: string): boolean {
  const query = search.trim().toLowerCase().replace(/^#/, '');
  if (!query) return true;
  const table = order.tableId.toLowerCase();
  return (
    table.includes(query) ||
    table.replace(/^t0+/, 't').includes(query) ||
    formatOrderNumber(order.number).includes(query)
  );
}

export function selectHistory(orders: Order[], filter: HistoryFilter, search: string, now: number): Order[] {
  return orders
    .filter((order) => {
      if (order.closedAt === null) return false;
      if (filter === 'TODAY' && daysAgo(order.closedAt, now) !== 0) return false;
      if (filter === 'YESTERDAY' && daysAgo(order.closedAt, now) !== 1) return false;
      if (filter === 'COMPLETED' && order.status !== 'BILLED') return false;
      if (filter === 'CANCELLED' && order.status !== 'CANCELLED') return false;
      return matchesSearch(order, search);
    })
    .sort((a, b) => (b.closedAt ?? 0) - (a.closedAt ?? 0));
}

export function selectWaiterStats(orders: Order[], waiterId: string, now: number) {
  const mine = orders.filter((order) => order.waiterId === waiterId);
  return {
    handledToday: mine.filter((order) => daysAgo(order.createdAt, now) === 0).length,
    completedToday: mine.filter(
      (order) => order.status === 'BILLED' && order.closedAt !== null && daysAgo(order.closedAt, now) === 0,
    ).length,
  };
}
