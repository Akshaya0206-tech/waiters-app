/**
 * Data-source contracts used by the app. Screens never import an
 * implementation; they go through stores and actions, which use `services`.
 *
 * These are internal seams, not a proposed production API.
 */
import type {
  CancellationInput,
  DeliveryInput,
  NewOrderInput,
  RoundInput,
} from '@/features/orders/orderLogic';
import type { MenuCategory, MenuItem, Order, PaymentMethod, RestaurantTable, Waiter } from '@/types';

export interface AuthService {
  getWaiters(): Promise<Waiter[]>;
  verifyPin(waiterId: string, pin: string): Promise<boolean>;
}

export interface MenuService {
  getCategories(): Promise<MenuCategory[]>;
  getItems(): Promise<MenuItem[]>;
}

export interface TableService {
  getTables(): Promise<RestaurantTable[]>;
  /** Both take the paid order that still holds the table. */
  startCleaning(order: Order): Promise<Order>;
  releaseTable(order: Order): Promise<Order>;
}

/**
 * Commands receive the latest known order and resolve with its new state. A
 * remote implementation would send `order.id` and return the server's copy.
 */
export interface OrderService {
  /** Active and closed orders. Closed orders make up the history. */
  getOrders(): Promise<Order[]>;
  createOrder(input: NewOrderInput): Promise<Order>;
  addRound(order: Order, input: RoundInput): Promise<Order>;
  updateDelivery(order: Order, input: DeliveryInput): Promise<Order>;
  cancelItems(order: Order, input: CancellationInput): Promise<Order>;
  markReadyToBill(order: Order, unsubmittedQty: number): Promise<Order>;
}

/** Prototype only. Delete together with `features/billing-simulation`. */
export interface BillingSimulationService {
  startBilling(order: Order, unsubmittedQty: number): Promise<Order>;
  completeBilling(order: Order, paymentMethod: PaymentMethod): Promise<Order>;
}

export interface Services {
  auth: AuthService;
  menu: MenuService;
  tables: TableService;
  orders: OrderService;
  billingSimulation: BillingSimulationService;
}
