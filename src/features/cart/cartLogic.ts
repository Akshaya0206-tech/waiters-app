import { localName, t, type PlainKey } from '@/i18n';
import type { CartItem, DishInstructions, DraftCart, MealType, MenuItem, Paise } from '@/types';
import { mealLabel } from '@/features/menu/menuLogic';
import { createId } from '@/utils/id';

export const QUICK_INSTRUCTIONS = [
  'Less spicy',
  'Extra spicy',
  'No onion',
  'No garlic',
  'Extra gravy',
  'No ice',
  'Serve hot',
  'Serve separately',
] as const satisfies PlainKey[];

/** Quick instructions are saved in English, so orders read correctly in either language. */
function quickLabel(saved: string): string {
  const known = QUICK_INSTRUCTIONS.find((label) => label === saved);
  return known ? t(known) : saved;
}

export const NO_INSTRUCTIONS: DishInstructions = { quick: [], custom: '' };
export const MAX_LINE_QUANTITY = 99;

export function normalizeInstructions(value: DishInstructions): DishInstructions {
  return { quick: [...new Set(value.quick)].sort(), custom: value.custom.trim() };
}

function instructionKey(value: DishInstructions): string {
  const { quick, custom } = normalizeInstructions(value);
  return `${quick.join('|')}::${custom.toLowerCase()}`;
}

export function hasInstructions(value: DishInstructions): boolean {
  return value.quick.length > 0 || value.custom.trim().length > 0;
}

export function describeInstructions(value: DishInstructions): string {
  return [...value.quick.map(quickLabel), value.custom.trim()].filter(Boolean).join(', ');
}

/** Combines lines that are the same dish with the same instructions. */
function mergeItems(items: CartItem[]): CartItem[] {
  const merged: CartItem[] = [];
  for (const item of items) {
    if (item.quantity <= 0) continue;
    const key = instructionKey(item.instructions);
    const index = merged.findIndex(
      (other) => other.menuItemId === item.menuItemId && instructionKey(other.instructions) === key,
    );
    const match = merged[index];
    if (match) {
      merged[index] = { ...match, quantity: Math.min(MAX_LINE_QUANTITY, match.quantity + item.quantity) };
    } else {
      merged.push(item);
    }
  }
  return merged;
}

export function addDish(
  items: CartItem[],
  menuItemId: string,
  instructions: DishInstructions = NO_INSTRUCTIONS,
  quantity = 1,
): CartItem[] {
  return mergeItems([
    ...items,
    { id: createId('cart'), menuItemId, quantity, instructions: normalizeInstructions(instructions) },
  ]);
}

export function setLineQuantity(items: CartItem[], lineId: string, quantity: number): CartItem[] {
  const next = Math.min(MAX_LINE_QUANTITY, Math.max(0, Math.trunc(quantity)));
  return items
    .map((item) => (item.id === lineId ? { ...item, quantity: next } : item))
    .filter((item) => item.quantity > 0);
}

/** Removes one of a dish: plain portions first, then the newest customised line. */
export function removeOneDish(items: CartItem[], menuItemId: string): CartItem[] {
  const candidates = items.filter((item) => item.menuItemId === menuItemId);
  const target = candidates.find((item) => !hasInstructions(item.instructions)) ?? candidates.at(-1);
  return target ? setLineQuantity(items, target.id, target.quantity - 1) : items;
}

/**
 * Applies instructions to `quantity` portions of a line. When that is fewer
 * than the whole line, the rest stays behind as its own line.
 */
export function setLineInstructions(
  items: CartItem[],
  lineId: string,
  instructions: DishInstructions,
  quantity: number,
): CartItem[] {
  const next = normalizeInstructions(instructions);
  return mergeItems(
    items.flatMap((item) => {
      if (item.id !== lineId) return [item];
      const changed = Math.min(item.quantity, Math.max(1, Math.trunc(quantity)));
      if (changed === item.quantity) return [{ ...item, instructions: next }];
      return [
        { ...item, quantity: item.quantity - changed },
        { ...item, id: createId('cart'), quantity: changed, instructions: next },
      ];
    }),
  );
}

export function cartQuantity(draft: Pick<DraftCart, 'items'> | null | undefined): number {
  return draft?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}

export interface ResolvedCartLine {
  item: CartItem;
  dish: MenuItem;
  subtotalPaise: Paise;
}

/** Joins cart lines with the current menu. Dishes no longer on the menu are dropped. */
export function resolveCart(items: CartItem[], menu: MenuItem[]): ResolvedCartLine[] {
  const byId = new Map(menu.map((dish) => [dish.id, dish]));
  return items.flatMap((item) => {
    const dish = byId.get(item.menuItemId);
    return dish ? [{ item, dish, subtotalPaise: dish.pricePaise * item.quantity }] : [];
  });
}

export function cartTotal(lines: ResolvedCartLine[]): Paise {
  return lines.reduce((sum, line) => sum + line.subtotalPaise, 0);
}

/** Separates the items that cannot stay in a draft when it switches meal. */
export function splitItemsByMeal(items: CartItem[], menu: MenuItem[], mealType: MealType) {
  const servedIds = new Set(menu.filter((dish) => dish.meals.includes(mealType)).map((dish) => dish.id));
  return {
    kept: items.filter((item) => servedIds.has(item.menuItemId)),
    removed: items.filter((item) => !servedIds.has(item.menuItemId)),
  };
}

/** Returns a message describing why the cart cannot be submitted, or null. */
export function validateCart(draft: DraftCart, menu: MenuItem[]): string | null {
  const lines = resolveCart(draft.items, menu);
  if (lines.length === 0) return t('Add at least one dish before placing the order.');
  const unavailable = lines.find((line) => !line.dish.isAvailable);
  if (unavailable) return t('{dish} is sold out. Remove it to continue.', { dish: localName(unavailable.dish) });
  const wrongMeal = lines.find((line) => !line.dish.meals.includes(draft.mealType));
  if (wrongMeal) {
    return t('{dish} is not on the {meal} menu.', {
      dish: localName(wrongMeal.dish),
      meal: mealLabel(draft.mealType).toLowerCase(),
    });
  }
  return null;
}
