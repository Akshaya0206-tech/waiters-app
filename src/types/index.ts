/** Milliseconds since the Unix epoch. */
export type Timestamp = number;
/** Integer number of paise. 100 paise = ₹1. */
export type Paise = number;

export type MealType = 'LUNCH' | 'DINNER';

export type Language = 'en' | 'ta';

export interface Waiter {
  id: string;
  name: string;
  nameTa?: string;
  staffId: string;
  role: 'Waiter';
}

export interface DemoSession {
  waiterId: string;
  startedAt: Timestamp;
}

export type TableArea = 'AC' | 'NON_AC';

/** Table configuration only. Live status is always derived from orders. */
export interface RestaurantTable {
  id: string;
  label: string;
  area: TableArea;
  seats: number;
}

export type TableStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'SERVING'
  | 'READY_TO_BILL'
  | 'BILLING'
  | 'PAID'
  | 'CLEANING';

export type MenuCategoryId =
  | 'starters'
  | 'biryani'
  | 'main-course'
  | 'gravy'
  | 'breads'
  | 'rice-noodles'
  | 'beverages'
  | 'desserts';

export interface MenuCategory {
  id: MenuCategoryId;
  name: string;
  nameTa?: string;
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  /** Shown when the app is in Tamil, and searchable in either language. */
  nameTa?: string;
  aliases: string[];
  pricePaise: Paise;
  categoryId: MenuCategoryId;
  meals: MealType[];
  isVeg: boolean;
  isAvailable: boolean;
  isPopular: boolean;
  /** Reserved for the real menu. Must reference a bundled asset, not a URL. */
  image?: string;
}

export interface DishInstructions {
  /** Selected quick instructions, always saved by their English label. */
  quick: string[];
  custom: string;
}

export interface CartItem {
  id: string;
  menuItemId: string;
  quantity: number;
  instructions: DishInstructions;
}

/** One draft per table. `orderId` is set when the draft is an additional round. */
export interface DraftCart {
  id: string;
  tableId: string;
  orderId: string | null;
  mealType: MealType;
  guestCount: number;
  items: CartItem[];
  note: string;
  updatedAt: Timestamp;
}

/**
 * Full order lifecycle. DRAFT orders live as `DraftCart`s, so a persisted
 * `Order` only ever uses the remaining states.
 */
export type OrderStatus = 'DRAFT' | 'OPEN' | 'READY' | 'BILLING' | 'BILLED' | 'CANCELLED';
export type PlacedOrderStatus = Exclude<OrderStatus, 'DRAFT'>;

export type PaymentMethod = 'CASH' | 'GPAY' | 'CARD';

export interface DeliveryEvent {
  id: string;
  at: Timestamp;
  waiterId: string;
  /** Positive when dishes were served, negative for a correction. */
  delta: number;
}

export type CancellationReason =
  | 'CUSTOMER_CHANGED_MIND'
  | 'ITEM_UNAVAILABLE'
  | 'INCORRECT_ORDER'
  | 'OTHER';

export interface CancellationEvent {
  id: string;
  at: Timestamp;
  waiterId: string;
  quantity: number;
  reason: CancellationReason;
}

export interface OrderLine {
  id: string;
  menuItemId: string;
  code: string;
  name: string;
  isVeg: boolean;
  /** Price captured when the round was placed. */
  unitPricePaise: Paise;
  /** Original quantity. Never changes, even after cancellations. */
  orderedQty: number;
  deliveredQty: number;
  instructions: DishInstructions;
  deliveries: DeliveryEvent[];
  cancellations: CancellationEvent[];
}

export interface OrderRound {
  id: string;
  number: number;
  /** Draft that produced this round. Makes submission idempotent. */
  draftId: string;
  waiterId: string;
  placedAt: Timestamp;
  note: string;
  lines: OrderLine[];
}

export interface Order {
  id: string;
  /** Human-friendly running number, shown as #0042. */
  number: number;
  tableId: string;
  waiterId: string;
  mealType: MealType;
  guestCount: number;
  status: PlacedOrderStatus;
  createdAt: Timestamp;
  readyAt: Timestamp | null;
  billingStartedAt: Timestamp | null;
  /** Set when the order is billed or cancelled. */
  closedAt: Timestamp | null;
  /** How the waiter recorded the payment. Absent until the order is billed. */
  paymentMethod?: PaymentMethod;
  cleaningStartedAt?: Timestamp | null;
  /**
   * When the cleaned table became available again. A billed order keeps its
   * table while this is null. Orders saved before cleaning existed lack it.
   */
  tableReleasedAt?: Timestamp | null;
  rounds: OrderRound[];
}

export type DeliveryStatus = 'PENDING' | 'PARTIAL' | 'SERVED' | 'CANCELLED';

export interface Preferences {
  haptics: boolean;
  largeText: boolean;
  language: Language;
}

export type Result<T = void> = { ok: true; value: T } | { ok: false; error: string };
