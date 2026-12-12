/**
 * Seed orders. They give every initially busy table a matching order and put a
 * few entries in the history. Times are relative to the moment of seeding.
 */
import type {
  CancellationReason,
  DishInstructions,
  MealType,
  Order,
  OrderLine,
  OrderRound,
  PaymentMethod,
  PlacedOrderStatus,
} from '@/types';
import { HOUR, MINUTE } from '@/utils/time';
import { mockMenuItems } from './menu';

interface SeedLine {
  code: string;
  qty: number;
  served?: number;
  servedAfterMin?: number;
  quick?: string[];
  cancelled?: { qty: number; reason: CancellationReason };
}

interface SeedOrder {
  number: number;
  tableId: string;
  waiterId: string;
  mealType: MealType;
  guestCount: number;
  status: PlacedOrderStatus;
  minutesAgo: number;
  closedAfterMin?: number;
  paymentMethod?: PaymentMethod;
  rounds: { afterMin: number; note?: string; lines: SeedLine[] }[];
}

const DAY_IN_MINUTES = (24 * HOUR) / MINUTE;

const seeds: SeedOrder[] = [
  // History
  {
    number: 34,
    tableId: 'T08',
    waiterId: 'waiter-ravi',
    mealType: 'DINNER',
    guestCount: 3,
    status: 'BILLED',
    minutesAgo: DAY_IN_MINUTES + 70,
    closedAfterMin: 52,
    paymentMethod: 'CASH',
    rounds: [
      {
        afterMin: 0,
        lines: [
          { code: 'PR01', qty: 6, served: 6, servedAfterMin: 14 },
          { code: 'CG01', qty: 2, served: 2, servedAfterMin: 14 },
        ],
      },
      { afterMin: 20, lines: [{ code: 'IC01', qty: 3, served: 3, servedAfterMin: 6 }] },
    ],
  },
  {
    number: 35,
    tableId: 'T03',
    waiterId: 'waiter-arun',
    mealType: 'DINNER',
    guestCount: 2,
    status: 'CANCELLED',
    minutesAgo: DAY_IN_MINUTES + 30,
    closedAfterMin: 5,
    rounds: [
      {
        afterMin: 0,
        lines: [{ code: 'CFR01', qty: 2, cancelled: { qty: 2, reason: 'CUSTOMER_CHANGED_MIND' } }],
      },
    ],
  },
  {
    number: 36,
    tableId: 'T10',
    waiterId: 'waiter-ravi',
    mealType: 'LUNCH',
    guestCount: 4,
    status: 'BILLED',
    minutesAgo: 135,
    closedAfterMin: 48,
    paymentMethod: 'GPAY',
    rounds: [
      {
        afterMin: 0,
        note: 'Birthday table',
        lines: [
          { code: 'MB01', qty: 2, served: 2, servedAfterMin: 16 },
          { code: 'CB01', qty: 2, served: 2, servedAfterMin: 16, quick: ['Less spicy'] },
          { code: 'GM01', qty: 2, served: 1, servedAfterMin: 11, cancelled: { qty: 1, reason: 'INCORRECT_ORDER' } },
        ],
      },
      { afterMin: 25, lines: [{ code: 'GJ01', qty: 4, served: 4, servedAfterMin: 5 }] },
    ],
  },
  // Active tables
  {
    number: 37,
    tableId: 'T09',
    waiterId: 'waiter-arun',
    mealType: 'LUNCH',
    guestCount: 5,
    status: 'BILLING',
    minutesAgo: 64,
    rounds: [
      {
        afterMin: 0,
        lines: [
          { code: 'VM01', qty: 3, served: 3, servedAfterMin: 12 },
          { code: 'NVM01', qty: 2, served: 2, servedAfterMin: 12 },
          { code: 'WB01', qty: 2, served: 2, servedAfterMin: 3 },
        ],
      },
    ],
  },
  {
    number: 38,
    tableId: 'T04',
    waiterId: 'waiter-ravi',
    mealType: 'LUNCH',
    guestCount: 4,
    status: 'READY',
    minutesAgo: 51,
    rounds: [
      {
        afterMin: 0,
        lines: [
          { code: 'CB01', qty: 3, served: 3, servedAfterMin: 15 },
          { code: 'VB01', qty: 1, served: 1, servedAfterMin: 15 },
        ],
      },
      { afterMin: 18, lines: [{ code: 'LJ01', qty: 4, served: 4, servedAfterMin: 6 }] },
    ],
  },
  {
    number: 39,
    tableId: 'T06',
    waiterId: 'waiter-ravi',
    mealType: 'LUNCH',
    guestCount: 3,
    status: 'OPEN',
    minutesAgo: 27,
    rounds: [
      {
        afterMin: 0,
        lines: [
          { code: 'C6501', qty: 1, served: 1, servedAfterMin: 11 },
          { code: 'MB01', qty: 2, served: 1, servedAfterMin: 18, quick: ['Extra gravy'] },
          { code: 'FLS01', qty: 2 },
        ],
      },
    ],
  },
  {
    number: 40,
    tableId: 'T11',
    waiterId: 'waiter-kumar',
    mealType: 'LUNCH',
    guestCount: 2,
    status: 'OPEN',
    minutesAgo: 12,
    rounds: [
      {
        afterMin: 0,
        lines: [
          { code: 'VM01', qty: 2 },
          { code: 'WB01', qty: 1 },
        ],
      },
    ],
  },
  {
    number: 41,
    tableId: 'T02',
    waiterId: 'waiter-ravi',
    mealType: 'LUNCH',
    guestCount: 4,
    status: 'OPEN',
    minutesAgo: 6,
    rounds: [
      {
        afterMin: 0,
        note: 'Serve starters first',
        lines: [
          { code: 'PT01', qty: 1, quick: ['Less spicy', 'No onion'] },
          { code: 'CB01', qty: 2 },
          { code: 'LJ01', qty: 2, quick: ['No ice'] },
        ],
      },
    ],
  },
];

const noInstructions: DishInstructions = { quick: [], custom: '' };

function buildLine(seed: SeedLine, id: string, waiterId: string, placedAt: number): OrderLine {
  const item = mockMenuItems.find((candidate) => candidate.code === seed.code);
  if (!item) throw new Error(`Seed order uses unknown dish code ${seed.code}`);
  const served = seed.served ?? 0;
  const servedAt = placedAt + (seed.servedAfterMin ?? 10) * MINUTE;
  return {
    id,
    menuItemId: item.id,
    code: item.code,
    name: item.name,
    isVeg: item.isVeg,
    unitPricePaise: item.pricePaise,
    orderedQty: seed.qty,
    deliveredQty: served,
    instructions: seed.quick ? { quick: seed.quick, custom: '' } : noInstructions,
    deliveries: served > 0 ? [{ id: `${id}-d1`, at: servedAt, waiterId, delta: served }] : [],
    cancellations: seed.cancelled
      ? [
          {
            id: `${id}-c1`,
            at: placedAt + 5 * MINUTE,
            waiterId,
            quantity: seed.cancelled.qty,
            reason: seed.cancelled.reason,
          },
        ]
      : [],
  };
}

export function createSeedOrders(now: number): Order[] {
  return seeds.map((seed): Order => {
    const id = `order-demo-${seed.number}`;
    const createdAt = now - seed.minutesAgo * MINUTE;
    const closedAt = seed.closedAfterMin === undefined ? null : createdAt + seed.closedAfterMin * MINUTE;

    const rounds = seed.rounds.map((round, roundIndex): OrderRound => {
      const roundId = `${id}-r${roundIndex + 1}`;
      const placedAt = createdAt + round.afterMin * MINUTE;
      return {
        id: roundId,
        number: roundIndex + 1,
        draftId: `${roundId}-draft`,
        waiterId: seed.waiterId,
        placedAt,
        note: round.note ?? '',
        lines: round.lines.map((line, lineIndex) =>
          buildLine(line, `${roundId}-l${lineIndex + 1}`, seed.waiterId, placedAt),
        ),
      };
    });

    const inBilling = seed.status === 'BILLING' || seed.status === 'BILLED';
    const billingStartedAt = inBilling ? (closedAt ?? now) - 4 * MINUTE : null;
    const readyAt =
      billingStartedAt !== null
        ? billingStartedAt - 2 * MINUTE
        : seed.status === 'READY'
          ? now - 3 * MINUTE
          : null;

    return {
      id,
      number: seed.number,
      tableId: seed.tableId,
      waiterId: seed.waiterId,
      mealType: seed.mealType,
      guestCount: seed.guestCount,
      status: seed.status,
      createdAt,
      readyAt,
      billingStartedAt,
      closedAt,
      paymentMethod: seed.paymentMethod,
      rounds,
    };
  });
}
