import {
  addDish,
  cartQuantity,
  cartTotal,
  removeOneDish,
  resolveCart,
  setLineInstructions,
  setLineQuantity,
  splitItemsByMeal,
  validateCart,
} from '@/features/cart/cartLogic';
import { mockMenuItems } from '@/mocks/menu';
import type { CartItem, DraftCart } from '@/types';
import { formatMoney } from '@/utils/money';
import { dishId } from './helpers';

const biryani = dishId('CB01');
const draftWith = (items: CartItem[], mealType: DraftCart['mealType'] = 'LUNCH'): DraftCart => ({
  id: 'd1', tableId: 'T05', orderId: null, mealType, guestCount: 2, items, note: '', updatedAt: 0,
});

describe('cart calculations', () => {
  it('totals the reference order at ₹590', () => {
    let items = addDish([], biryani, undefined, 2);
    items = addDish(items, dishId('C6501'));
    items = addDish(items, dishId('LJ01'), undefined, 2);
    const total = cartTotal(resolveCart(items, mockMenuItems));
    expect(total).toBe(59_000);
    expect(formatMoney(total)).toBe('₹590');
    expect(cartQuantity({ items })).toBe(5);
  });

  it('never goes below zero and drops empty lines', () => {
    let items = addDish([], biryani);
    items = removeOneDish(items, biryani);
    expect(items).toEqual([]);
    expect(removeOneDish(items, biryani)).toEqual([]);
    const [line] = addDish([], biryani, undefined, 3);
    expect(setLineQuantity([line!], line!.id, -4)).toEqual([]);
  });

  it('keeps separate lines for different instructions and merges equal ones', () => {
    const spicy = { quick: ['Extra spicy'], custom: '' };
    let items = addDish([], biryani, undefined, 3);
    items = setLineInstructions(items, items[0]!.id, spicy, 1);
    expect(items.map((item) => [item.quantity, item.instructions.quick])).toEqual([
      [2, []],
      [1, ['Extra spicy']],
    ]);
    // Adding the same customised dish again joins the existing line.
    items = addDish(items, biryani, spicy);
    expect(items.map((item) => item.quantity)).toEqual([2, 2]);
    // Clearing the instructions joins it back with the plain portions.
    items = setLineInstructions(items, items[1]!.id, { quick: [], custom: ' ' }, 2);
    expect(items.map((item) => item.quantity)).toEqual([4]);
  });

  it('removes plain portions before customised ones', () => {
    let items = addDish([], biryani, { quick: ['No onion'], custom: '' });
    items = addDish(items, biryani);
    items = removeOneDish(items, biryani);
    expect(items[0]?.instructions.quick).toEqual(['No onion']);
  });
});

describe('cart validation', () => {
  it('rejects an empty cart, sold-out dishes and dishes from the other meal', () => {
    expect(validateCart(draftWith([]), mockMenuItems)).toMatch(/at least one dish/);
    expect(validateCart(draftWith(addDish([], dishId('FF01'))), mockMenuItems)).toMatch(/sold out/);
    expect(validateCart(draftWith(addDish([], dishId('PR01'))), mockMenuItems)).toMatch(/not on the lunch menu/);
    expect(validateCart(draftWith(addDish([], biryani)), mockMenuItems)).toBeNull();
  });

  it('separates items that the other meal does not serve', () => {
    const items = addDish(addDish([], dishId('VM01')), biryani);
    const { kept, removed } = splitItemsByMeal(items, mockMenuItems, 'DINNER');
    expect(kept.map((item) => item.menuItemId)).toEqual([biryani]);
    expect(removed.map((item) => item.menuItemId)).toEqual([dishId('VM01')]);
  });
});

describe('formatMoney', () => {
  it('uses Indian digit grouping', () => {
    expect(formatMoney(0)).toBe('₹0');
    expect(formatMoney(123_456_700)).toBe('₹12,34,567');
    expect(formatMoney(100_050)).toBe('₹1,000.50');
  });
});
