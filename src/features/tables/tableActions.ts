/** Getting a table ready for its next guests after the bill is paid. */
import { requireOrder } from '@/features/orders/orderActions';
import { runExclusive } from '@/features/orders/runExclusive';
import { services } from '@/services';
import { useOrderStore } from '@/stores/orderStore';

export function startCleaning(orderId: string) {
  return runExclusive(async () => {
    const updated = await services.tables.startCleaning(requireOrder(orderId));
    useOrderStore.getState().saveOrder(updated);
    return updated;
  });
}

export function markTableAvailable(orderId: string) {
  return runExclusive(async () => {
    const updated = await services.tables.releaseTable(requireOrder(orderId));
    useOrderStore.getState().saveOrder(updated);
    return updated;
  });
}
