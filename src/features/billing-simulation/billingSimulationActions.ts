/**
 * PROTOTYPE ONLY. Stands in for the restaurant's billing software. Remove this
 * folder when real billing integration is added.
 */
import { requireOrder, unsubmittedQtyForOrder } from '@/features/orders/orderActions';
import { runExclusive } from '@/features/orders/runExclusive';
import { services } from '@/services';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import type { PaymentMethod } from '@/types';

export function simulateBillingStarted(orderId: string) {
  return runExclusive(async () => {
    const order = requireOrder(orderId);
    const updated = await services.billingSimulation.startBilling(order, unsubmittedQtyForOrder(order));
    useOrderStore.getState().saveOrder(updated);
    useCartStore.getState().removeDraft(updated.tableId);
    return updated;
  });
}

export function simulateBillCompleted(orderId: string, paymentMethod: PaymentMethod) {
  return runExclusive(async () => {
    const updated = await services.billingSimulation.completeBilling(requireOrder(orderId), paymentMethod);
    useOrderStore.getState().saveOrder(updated);
    return updated;
  });
}
