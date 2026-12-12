/** The journeys from the product brief, run against the real stores and services. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bootstrapApp, eraseAndRestart, resetDemoData } from '@/features/app/appData';
import { logout, startSession, verifyPin } from '@/features/auth/authActions';
import {
  simulateBillCompleted,
  simulateBillingStarted,
} from '@/features/billing-simulation/billingSimulationActions';
import { cartQuantity } from '@/features/cart/cartLogic';
import {
  adjustDelivered,
  cancelItems,
  markReadyToBill,
  setLineServed,
  startAdditionalDraft,
  startDraft,
  submitDraft,
} from '@/features/orders/orderActions';
import { billingEligibility, billItems, cancelledQty, deliveryStatus, isActiveOrder, orderLines, summarizeOrder } from '@/features/orders/orderLogic';
import { selectActiveOrders, selectHistory, selectWaiterStats } from '@/features/orders/orderSelectors';
import { markTableAvailable, startCleaning } from '@/features/tables/tableActions';
import { countTables, selectTableViews } from '@/features/tables/tableLogic';
import { mockTables } from '@/mocks/tables';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import type { Order } from '@/types';
import { add, expectOk, findLine, freshInstall, getOrder, placeOrder, RAVI, restartApp, signedInApp, tableStatus } from './helpers';

const REFERENCE = { CB01: 2, C6501: 1, LJ01: 2 };
const orders = () => useOrderStore.getState().orders;
const draftOf = (tableId: string) => useCartStore.getState().drafts[tableId];

async function serveAll(order: Order) {
  for (const line of orderLines(getOrder(order.id))) expectOk(await setLineServed(order.id, line.id, true));
}

beforeEach(() => signedInApp());

describe('seed data', () => {
  it('gives each table the requested status, backed by an order', () => {
    const statuses = Object.fromEntries(mockTables.map((table) => [table.id, tableStatus(table.id)]));
    expect(statuses).toEqual({
      T01: 'AVAILABLE', T02: 'OCCUPIED', T03: 'AVAILABLE', T04: 'READY_TO_BILL', T05: 'AVAILABLE', T06: 'SERVING',
      T07: 'AVAILABLE', T08: 'AVAILABLE', T09: 'BILLING', T10: 'AVAILABLE', T11: 'OCCUPIED', T12: 'AVAILABLE',
    });
    expect(countTables(selectTableViews(mockTables, orders()))).toEqual({ total: 12, available: 7, active: 5 });
  });
});

describe('scenario 1: normal order', () => {
  it('places a ₹590 order and occupies the table', async () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    add('T05', 'CB01', 2);
    expect(tableStatus('T05')).toBe('AVAILABLE');
    add('T05', 'C6501');
    add('T05', 'LJ01', 2);

    const before = Date.now();
    const { order } = expectOk(await submitDraft('T05'));
    expect(summarizeOrder(order)).toMatchObject({ totalPaise: 59_000, activeQty: 5, servedQty: 0, pendingQty: 5 });
    expect(order).toMatchObject({ tableId: 'T05', waiterId: RAVI, mealType: 'LUNCH', guestCount: 2, number: 42 });
    expect(order.createdAt).toBeGreaterThanOrEqual(before);
    expect(tableStatus('T05')).toBe('OCCUPIED');
    expect(draftOf('T05')).toBeUndefined();
    expect(selectActiveOrders(orders(), RAVI).map((entry) => entry.id)).toContain(order.id);
  });
});

describe('scenarios 2 and 3: delivery and billing eligibility', () => {
  it('blocks billing until every dish is served', async () => {
    const placed = await placeOrder('T05', REFERENCE);
    let order = expectOk(await adjustDelivered(placed.id, findLine(placed, 'CB01').id, 1));
    expect(deliveryStatus(findLine(order, 'CB01'))).toBe('PARTIAL');
    expect(summarizeOrder(order)).toMatchObject({ servedQty: 1, activeQty: 5 });
    expect(tableStatus('T05')).toBe('SERVING');
    expect(billingEligibility(order, 0)).toEqual({ eligible: false, message: '4 items remaining before billing.' });
    expect(await markReadyToBill(order.id)).toEqual({ ok: false, error: '4 items remaining before billing.' });

    await serveAll(order);
    order = getOrder(order.id);
    expect(summarizeOrder(order)).toMatchObject({ servedQty: 5, activeQty: 5, progress: 1 });
    expect(billingEligibility(order, 0).eligible).toBe(true);
    expectOk(await markReadyToBill(order.id));
    expect(tableStatus('T05')).toBe('READY_TO_BILL');
  });

  it('keeps served quantity between zero and the active quantity', async () => {
    const order = await placeOrder('T05', REFERENCE);
    const { id } = findLine(order, 'CB01');
    expectOk(await adjustDelivered(order.id, id, -1));
    expect(findLine(getOrder(order.id), 'CB01').deliveredQty).toBe(0);
    // Five rapid taps on a line of two.
    await Promise.all(Array.from({ length: 5 }, () => adjustDelivered(order.id, id, 1)));
    const line = findLine(getOrder(order.id), 'CB01');
    expect(line.deliveredQty).toBe(2);
    expect(line.deliveries.map((event) => event.delta)).toEqual([1, 1]);
  });

  it('reopens a READY order when a served dish is corrected', async () => {
    const order = await placeOrder('T05', { CB01: 2 });
    await serveAll(order);
    expectOk(await markReadyToBill(order.id));
    expectOk(await setLineServed(order.id, findLine(order, 'CB01').id, false));
    expect(getOrder(order.id)).toMatchObject({ status: 'OPEN', readyAt: null });
    expect(tableStatus('T05')).toBe('OCCUPIED');
  });
});

describe('scenario 4: additional rounds', () => {
  it('adds a round, reopens the order and keeps earlier deliveries', async () => {
    const first = await placeOrder('T05', { CB01: 2, GJ01: 1 });
    await serveAll(first);
    expectOk(await markReadyToBill(first.id));

    expectOk(startAdditionalDraft(first.id));
    add('T05', 'GJ01', 2);
    // Unsent items alone already block billing.
    expect(await simulateBillingStarted(first.id)).toEqual({
      ok: false,
      error: 'Place or discard 2 unsent items before billing.',
    });

    const { order, roundNumber } = expectOk(await submitDraft('T05'));
    expect(roundNumber).toBe(2);
    expect(order).toMatchObject({ id: first.id, number: first.number, status: 'OPEN' });
    expect(orders().filter((entry) => entry.tableId === 'T05')).toHaveLength(1);
    expect(deliveryStatus(findLine(order, 'CB01'))).toBe('SERVED');
    // The same dish in two rounds is tracked as two lines.
    expect(findLine(order, 'GJ01', 1).id).not.toBe(findLine(order, 'GJ01', 2).id);
    expect(deliveryStatus(findLine(order, 'GJ01', 1))).toBe('SERVED');
    expect(deliveryStatus(findLine(order, 'GJ01', 2))).toBe('PENDING');
    expect(billingEligibility(order, 0).eligible).toBe(false);
    expect(summarizeOrder(order).totalPaise).toBe(36_000 + 18_000);

    await serveAll(order);
    expect(billingEligibility(getOrder(order.id), 0).eligible).toBe(true);
  });
});

describe('scenario 6: persistence', () => {
  it('restores drafts, orders, progress and the session after a restart', async () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 3 }));
    add('T05', 'CB01', 2);
    await restartApp();
    expect(useAuthStore.getState().session?.waiterId).toBe(RAVI);
    expect(draftOf('T05')).toMatchObject({ guestCount: 3, mealType: 'LUNCH' });
    expect(cartQuantity(draftOf('T05'))).toBe(2);

    const { order } = expectOk(await submitDraft('T05'));
    expectOk(await adjustDelivered(order.id, findLine(order, 'CB01').id, 1));
    const saved = getOrder(order.id);
    await restartApp();
    expect(getOrder(order.id)).toEqual(saved);
    expect(draftOf('T05')).toBeUndefined();
    expect(orders()).toHaveLength(9);
  });

  it('discards a draft whose order was already saved when the app stopped', async () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    add('T05', 'CB01');
    const draft = draftOf('T05')!;
    expectOk(await submitDraft('T05'));
    useCartStore.getState().saveDraft(draft);
    await restartApp();
    expect(draftOf('T05')).toBeUndefined();
  });

  it('reports unreadable data instead of overwriting it, and can recover', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await AsyncStorage.setItem('qazeen:orders', '{not json');
    await expect(bootstrapApp()).rejects.toThrow();
    expect(await AsyncStorage.getItem('qazeen:orders')).toBe('{not json');
    await eraseAndRestart();
    expect(orders()).toHaveLength(8);
    log.mockRestore();
  });
});

describe('scenario 7: simulated billing', () => {
  it('lists each dish once and adds up to the order total', async () => {
    const first = await placeOrder('T05', REFERENCE);
    expectOk(startAdditionalDraft(first.id));
    add('T05', 'CB01', 1);
    expectOk(await submitDraft('T05'));
    const order = expectOk(await cancelItems(first.id, findLine(first, 'C6501').id, 1, 'OTHER'));
    const items = billItems(order);
    expect(items.map((item) => [item.name, item.quantity])).toEqual([
      ['Chicken Biryani', 3],
      ['Lime Juice', 2],
    ]);
    expect(items.reduce((sum, item) => sum + item.amountPaise, 0)).toBe(summarizeOrder(order).totalPaise);
  });

  it('locks the order, then moves it to history', async () => {
    const order = await placeOrder('T05', REFERENCE);
    const lineId = findLine(order, 'CB01').id;
    expect((await simulateBillingStarted(order.id)).ok).toBe(false);
    await serveAll(order);
    expectOk(await markReadyToBill(order.id));
    expect((await simulateBillCompleted(order.id, 'CASH')).ok).toBe(false);
    expectOk(await simulateBillingStarted(order.id));
    expect(tableStatus('T05')).toBe('BILLING');

    expect((await adjustDelivered(order.id, lineId, -1)).ok).toBe(false);
    expect((await cancelItems(order.id, lineId, 1, 'OTHER')).ok).toBe(false);
    expect(startAdditionalDraft(order.id).ok).toBe(false);

    const completedBefore = selectWaiterStats(orders(), RAVI, Date.now()).completedToday;
    const done = expectOk(await simulateBillCompleted(order.id, 'CARD'));
    expect(done.status).toBe('BILLED');
    expect(done.paymentMethod).toBe('CARD');
    expect(done.closedAt).not.toBeNull();
    expect(tableStatus('T05')).toBe('PAID');
    expect(selectHistory(orders(), 'TODAY', 't5', Date.now()).map((entry) => entry.id)).toEqual([order.id]);
    expect(selectWaiterStats(orders(), RAVI, Date.now()).completedToday).toBe(completedBefore + 1);
    expect((await simulateBillCompleted(order.id, 'CASH')).ok).toBe(false);
    expect(getOrder(order.id).paymentMethod).toBe('CARD');
  });
});

describe('cleaning after the bill', () => {
  const payFor = async (tableId: string) => {
    const order = await placeOrder(tableId, REFERENCE);
    await serveAll(order);
    expectOk(await markReadyToBill(order.id));
    expect((await startCleaning(order.id)).ok).toBe(false);
    expectOk(await simulateBillingStarted(order.id));
    return expectOk(await simulateBillCompleted(order.id, 'CASH'));
  };

  it('keeps the table from new guests until it is cleaned and released', async () => {
    const { id } = await payFor('T05');
    const start = () => startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }).ok;
    expect(tableStatus('T05')).toBe('PAID');
    expect(start()).toBe(false);
    expect((await markTableAvailable(id)).ok).toBe(false);

    const started = expectOk(await startCleaning(id));
    expect(tableStatus('T05')).toBe('CLEANING');
    expect(start()).toBe(false);
    expect(expectOk(await startCleaning(id)).cleaningStartedAt).toBe(started.cleaningStartedAt);

    await restartApp();
    expect(tableStatus('T05')).toBe('CLEANING');
    expectOk(await markTableAvailable(id));
    expect(tableStatus('T05')).toBe('AVAILABLE');
    expect(start()).toBe(true);
  });

  it('treats orders billed before cleaning existed as released', async () => {
    const { cleaningStartedAt, tableReleasedAt, ...older } = await payFor('T05');
    expect([cleaningStartedAt, tableReleasedAt]).toEqual([null, null]);
    useOrderStore.getState().replaceOrders([older]);
    expect(tableStatus('T05')).toBe('AVAILABLE');
  });
});

describe('scenario 8: edge cases', () => {
  it('checks the demo PIN', async () => {
    expect(await verifyPin(RAVI, '0000')).toBe(false);
    expect(await verifyPin(RAVI, '2580')).toBe(true);
  });

  it('refuses an empty cart', async () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    expect((await submitDraft('T05')).ok).toBe(false);
    expect(tableStatus('T05')).toBe('AVAILABLE');
  });

  it('creates one order when Place Order is tapped repeatedly', async () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    add('T05', 'CB01');
    const results = await Promise.all([submitDraft('T05'), submitDraft('T05'), submitDraft('T05')]);
    expect(results.map((result) => result.ok)).toEqual([true, false, false]);
    expect(orders().filter((order) => order.tableId === 'T05')).toHaveLength(1);
  });

  it('prevents a second active order for a table', async () => {
    expect(startDraft({ tableId: 'T02', mealType: 'LUNCH', guestCount: 2 }).ok).toBe(false);
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    add('T05', 'CB01');
    const stale = draftOf('T05')!;
    expectOk(await submitDraft('T05'));
    useCartStore.getState().saveDraft({ ...stale, id: 'stale-draft' });
    expect((await submitDraft('T05')).ok).toBe(false);
    expect(orders().filter((order) => order.tableId === 'T05' && isActiveOrder(order))).toHaveLength(1);
  });

  it('keeps unfinished carts of different tables apart', () => {
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    expectOk(startDraft({ tableId: 'T07', mealType: 'DINNER', guestCount: 9 }));
    add('T05', 'CB01', 2);
    add('T07', 'PR01', 4);
    expect(cartQuantity(draftOf('T05'))).toBe(2);
    expect(cartQuantity(draftOf('T07'))).toBe(4);
    expect(draftOf('T07')?.guestCount).toBe(2);
    // Reopening a table resumes its own cart.
    expectOk(startDraft({ tableId: 'T05', mealType: 'LUNCH', guestCount: 2 }));
    expect(cartQuantity(draftOf('T05'))).toBe(2);
  });

  it('cancels unserved portions only and recalculates the total', async () => {
    const order = await placeOrder('T05', REFERENCE);
    const lineId = findLine(order, 'CB01').id;
    expectOk(await adjustDelivered(order.id, lineId, 1));
    expect(await cancelItems(order.id, lineId, 2, 'OTHER')).toEqual({
      ok: false,
      error: 'Dishes that were already served cannot be cancelled.',
    });
    const updated = expectOk(await cancelItems(order.id, lineId, 1, 'INCORRECT_ORDER'));
    const line = findLine(updated, 'CB01');
    expect([line.orderedQty, cancelledQty(line), line.deliveredQty]).toEqual([2, 1, 1]);
    expect(line.cancellations[0]?.reason).toBe('INCORRECT_ORDER');
    expect(summarizeOrder(updated)).toMatchObject({ totalPaise: 41_000, activeQty: 4, servedQty: 1 });
  });

  it('closes the order and frees the table when everything is cancelled', async () => {
    const order = await placeOrder('T05', { CB01: 2, LJ01: 1 });
    expectOk(await cancelItems(order.id, findLine(order, 'CB01').id, 2, 'CUSTOMER_CHANGED_MIND'));
    const closed = expectOk(await cancelItems(order.id, findLine(order, 'LJ01').id, 1, 'CUSTOMER_CHANGED_MIND'));
    expect(closed.status).toBe('CANCELLED');
    expect(tableStatus('T05')).toBe('AVAILABLE');
    expect(selectHistory(orders(), 'CANCELLED', '', Date.now())[0]?.id).toBe(order.id);
  });

  it('keeps orders and drafts when another waiter signs in', async () => {
    expectOk(startDraft({ tableId: 'T07', mealType: 'LUNCH', guestCount: 1 }));
    add('T07', 'CB01');
    const order = await placeOrder('T05', REFERENCE);
    logout();
    startSession('waiter-suresh');
    expect(selectActiveOrders(orders(), 'waiter-suresh')).toEqual([]);
    expect(getOrder(order.id).waiterId).toBe(RAVI);
    expect(cartQuantity(draftOf('T07'))).toBe(1);
  });

  it('restores the original dataset on reset and seeds only once', async () => {
    await placeOrder('T05', REFERENCE);
    await restartApp();
    expect(orders()).toHaveLength(9);
    expectOk(await resetDemoData());
    expect(orders()).toHaveLength(8);
    expect(tableStatus('T05')).toBe('AVAILABLE');
    expect(useAuthStore.getState().session?.waiterId).toBe(RAVI);
  });

  it('starts signed out on a fresh install', async () => {
    await freshInstall();
    expect(useAuthStore.getState().session).toBeNull();
    expect(orders()).toHaveLength(8);
  });
});
