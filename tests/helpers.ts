import AsyncStorage from '@react-native-async-storage/async-storage';
import { bootstrapApp } from '@/features/app/appData';
import { startSession } from '@/features/auth/authActions';
import { addDish } from '@/features/cart/cartLogic';
import { startDraft, submitDraft } from '@/features/orders/orderActions';
import { deriveTableStatus } from '@/features/tables/tableLogic';
import { findOrderHoldingTable } from '@/features/orders/orderSelectors';
import { mockMenuItems } from '@/mocks/menu';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import { usePreferencesStore } from '@/stores/preferencesStore';
import type { MealType, Order, OrderLine, Result } from '@/types';

export const RAVI = 'waiter-ravi';

export const dishId = (code: string) => {
  const dish = mockMenuItems.find((item) => item.code === code);
  if (!dish) throw new Error(`No dish ${code}`);
  return dish.id;
};

const persistedStores = [useAuthStore, useCartStore, useOrderStore, usePreferencesStore];

/** Drops everything held in memory, then restores it from storage like a cold start. */
export async function restartApp() {
  // Let pending writes reach storage before memory is cleared.
  await new Promise((resolve) => setImmediate(resolve));
  const saved = await AsyncStorage.getAllKeys().then((keys) => AsyncStorage.multiGet(keys));
  persistedStores.forEach((store) => (store as { setState: (s: unknown, r: true) => void }).setState(
    (store as { getInitialState: () => unknown }).getInitialState(), true));
  await new Promise((resolve) => setImmediate(resolve));
  // Clearing memory also writes through to storage, so put the real data back.
  await AsyncStorage.multiSet(saved as [string, string][]);
  await bootstrapApp();
}

export async function freshInstall() {
  await AsyncStorage.clear();
  persistedStores.forEach((store) => (store as { setState: (s: unknown, r: true) => void }).setState(
    (store as { getInitialState: () => unknown }).getInitialState(), true));
  await new Promise((resolve) => setImmediate(resolve));
  await AsyncStorage.clear();
  await bootstrapApp();
}

export async function signedInApp(waiterId = RAVI) {
  await freshInstall();
  startSession(waiterId);
}

export const add = (tableId: string, code: string, quantity = 1) =>
  useCartStore.getState().updateItems(tableId, (items) => addDish(items, dishId(code), undefined, quantity));

export function expectOk<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(`Expected success, got: ${result.error}`);
  return result.value;
}

export async function placeOrder(
  tableId: string,
  dishes: Record<string, number>,
  mealType: MealType = 'LUNCH',
): Promise<Order> {
  expectOk(startDraft({ tableId, mealType, guestCount: 2 }));
  Object.entries(dishes).forEach(([code, quantity]) => add(tableId, code, quantity));
  return expectOk(await submitDraft(tableId)).order;
}

export const getOrder = (id: string): Order => {
  const order = useOrderStore.getState().orders.find((candidate) => candidate.id === id);
  if (!order) throw new Error('Order missing');
  return order;
};

export const findLine = (order: Order, code: string, round = 1): OrderLine => {
  const line = order.rounds[round - 1]?.lines.find((candidate) => candidate.code === code);
  if (!line) throw new Error(`Line ${code} missing`);
  return line;
};

export const tableStatus = (tableId: string) =>
  deriveTableStatus(findOrderHoldingTable(useOrderStore.getState().orders, tableId));
