/** Local implementations. Nothing here touches the network. */
import * as orderLogic from '@/features/orders/orderLogic';
import { menuCategories, mockMenuItems } from '@/mocks/menu';
import { createSeedOrders } from '@/mocks/orders';
import { mockTables } from '@/mocks/tables';
import { mockPins, mockWaiters } from '@/mocks/waiters';
import type { Services } from '../types';

export const mockServices: Services = {
  auth: {
    getWaiters: async () => mockWaiters,
    verifyPin: async (waiterId, pin) => mockPins[waiterId] === pin,
  },
  menu: {
    getCategories: async () => menuCategories,
    getItems: async () => mockMenuItems,
  },
  tables: {
    getTables: async () => mockTables,
    startCleaning: async (order) => orderLogic.startCleaning(order, Date.now()),
    releaseTable: async (order) => orderLogic.releaseTable(order, Date.now()),
  },
  orders: {
    getOrders: async () => createSeedOrders(Date.now()),
    createOrder: async (input) => orderLogic.createOrder(input, Date.now()),
    addRound: async (order, input) => orderLogic.addRound(order, input, Date.now()),
    updateDelivery: async (order, input) => orderLogic.setDeliveredQty(order, input, Date.now()),
    cancelItems: async (order, input) => orderLogic.cancelLineQty(order, input, Date.now()),
    markReadyToBill: async (order, unsubmittedQty) =>
      orderLogic.markReadyToBill(order, unsubmittedQty, Date.now()),
  },
  billingSimulation: {
    startBilling: async (order, unsubmittedQty) => orderLogic.startBilling(order, unsubmittedQty, Date.now()),
    completeBilling: async (order, paymentMethod) => orderLogic.completeBilling(order, paymentMethod, Date.now()),
  },
};
