import type { Order, Paise } from '@/types';

const DUMMY_UPI_ID = 'manis@demo';

/**
 * Who a scanned QR pays. While the dummy ID is in place the QR is shown as a
 * demo. With a real UPI ID, scanning it asks the customer for real money.
 */
export const payee = {
  upiId: DUMMY_UPI_ID,
  name: "Mani's Restaurant",
};

export const isDemoPayee = () => payee.upiId === DUMMY_UPI_ID;

/** Standard UPI link. GPay and other UPI apps read the payee and amount from it. */
export function buildUpiLink(order: Pick<Order, 'number' | 'tableId'>, totalPaise: Paise): string {
  const amount = `${Math.floor(totalPaise / 100)}.${String(totalPaise % 100).padStart(2, '0')}`;
  const note = `Order ${String(order.number).padStart(4, '0')} Table ${order.tableId}`;
  return `upi://pay?pa=${payee.upiId}&pn=${encodeURIComponent(payee.name)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
}
