import { holdsTable, isEditableOrder } from '@/features/orders/orderLogic';
import { runExclusive } from '@/features/orders/runExclusive';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useMenuStore } from '@/stores/menuStore';
import { useOrderStore } from '@/stores/orderStore';
import { assertHydrated, clearSavedData } from '@/stores/persistence';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { useTableStore } from '@/stores/tableStore';
import type { DraftCart, Order } from '@/types';

/** Keeps only drafts that can still be submitted given the saved orders. */
export function reconcileDrafts(drafts: Record<string, DraftCart>, orders: Order[]): Record<string, DraftCart> {
  const submitted = new Set(orders.flatMap((order) => order.rounds.map((round) => round.draftId)));
  const isUsable = (draft: DraftCart) => {
    if (submitted.has(draft.id)) return false;
    if (draft.orderId === null) {
      return !orders.some((order) => order.tableId === draft.tableId && holdsTable(order));
    }
    return orders.some((order) => order.id === draft.orderId && isEditableOrder(order));
  };
  return Object.fromEntries(Object.entries(drafts).filter(([, draft]) => isUsable(draft)));
}

/** Restores saved state and seeds demo orders on first launch only. */
export async function bootstrapApp() {
  await Promise.all([
    useAuthStore.persist.rehydrate(),
    useCartStore.persist.rehydrate(),
    useOrderStore.persist.rehydrate(),
    usePreferencesStore.persist.rehydrate(),
  ]);
  assertHydrated();

  const [waiters, tables, categories, items] = await Promise.all([
    services.auth.getWaiters(),
    services.tables.getTables(),
    services.menu.getCategories(),
    services.menu.getItems(),
  ]);
  useAuthStore.getState().setWaiters(waiters);
  useTableStore.getState().setTables(tables);
  useMenuStore.getState().setMenu(categories, items);

  const { session, setSession } = useAuthStore.getState();
  if (session && !waiters.some((waiter) => waiter.id === session.waiterId)) setSession(null);

  if (!useOrderStore.getState().seeded) {
    useOrderStore.getState().replaceOrders(await services.orders.getOrders());
  }
  const { drafts, replaceDrafts } = useCartStore.getState();
  replaceDrafts(reconcileDrafts(drafts, useOrderStore.getState().orders));
}

/** Restores the original demo orders. The session and settings are kept. */
export function resetDemoData() {
  return runExclusive(async () => {
    const orders = await services.orders.getOrders();
    useCartStore.getState().replaceDrafts({});
    useOrderStore.getState().replaceOrders(orders);
  });
}

/** Recovery path for saved data that cannot be read. */
export async function eraseAndRestart() {
  await clearSavedData();
  await bootstrapApp();
}
