import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order } from '@/types';
import { persistConfig } from './persistence';

interface OrderState {
  /** Every order, active and closed. Tables and history are derived from it. */
  orders: Order[];
  /** False only until the demo dataset has been written once. */
  seeded: boolean;
  saveOrder: (order: Order) => void;
  replaceOrders: (orders: Order[]) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      seeded: false,
      saveOrder: (order) =>
        set((state) => ({
          orders: state.orders.some((existing) => existing.id === order.id)
            ? state.orders.map((existing) => (existing.id === order.id ? order : existing))
            : [...state.orders, order],
        })),
      replaceOrders: (orders) => set({ orders, seeded: true }),
    }),
    persistConfig('orders', (state: OrderState) => ({ orders: state.orders, seeded: state.seeded })),
  ),
);

export const useOrder = (orderId: string | undefined) =>
  useOrderStore((state) => state.orders.find((order) => order.id === orderId));
