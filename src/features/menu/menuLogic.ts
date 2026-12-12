import { localName, t } from '@/i18n';
import { useMenuStore } from '@/stores/menuStore';
import type { MealType, MenuCategoryId, MenuItem, OrderLine } from '@/types';

export type MenuFilterId = 'all' | 'popular' | MenuCategoryId;

export interface MenuQuery {
  mealType: MealType;
  filter: MenuFilterId;
  vegOnly: boolean;
  search: string;
}

const normalize = (value: string) =>
  value
    .normalize('NFC')
    .toLowerCase()
    // Keeps Latin letters, digits and the Tamil block.
    .replace(/[^a-z0-9\u0b80-\u0bff]+/g, ' ')
    .trim();

/**
 * Relevance of a dish for a query, or 0 when it does not match. Codes and name
 * prefixes rank first, then word prefixes, aliases and partial text.
 */
export function searchScore(item: MenuItem, rawQuery: string): number {
  const query = normalize(rawQuery);
  if (!query) return 1;
  const names = [item.name, item.nameTa ?? ''].map(normalize);
  const nameWords = names.join(' ').split(' ');
  const code = normalize(item.code);
  const aliases = item.aliases.map(normalize);
  const tokens = query.split(' ');
  const everyTokenStartsAWordIn = (words: string[]) =>
    tokens.every((token) => words.some((word) => word.startsWith(token)));

  if (code === query) return 100;
  if (names.some((name) => name.startsWith(query))) return 90;
  if (code.startsWith(query)) return 80;
  if (everyTokenStartsAWordIn(nameWords)) return 70;
  if (everyTokenStartsAWordIn([...nameWords, ...aliases.join(' ').split(' ')])) return 60;

  const haystack = [...names, code, ...aliases].join(' ');
  return tokens.every((token) => haystack.includes(token)) ? 40 : 0;
}

export function filterMenu(items: MenuItem[], query: MenuQuery): MenuItem[] {
  const visible = items.filter(
    (item) =>
      item.meals.includes(query.mealType) &&
      (!query.vegOnly || item.isVeg) &&
      (query.filter === 'all' ||
        (query.filter === 'popular' ? item.isPopular : item.categoryId === query.filter)),
  );
  if (!query.search.trim()) return visible;
  return visible
    .map((item) => ({ item, score: searchScore(item, query.search) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

export const mealLabel = (mealType: MealType) => t(mealType === 'LUNCH' ? 'Lunch' : 'Dinner');

/**
 * Name of an ordered dish in the current language. An order keeps the name it
 * was placed with, so the translation applies only while the menu still agrees.
 */
export function orderedDishName(line: Pick<OrderLine, 'menuItemId' | 'name'>): string {
  const dish = useMenuStore.getState().items.find((item) => item.id === line.menuItemId);
  return dish?.name === line.name ? localName(dish) : line.name;
}

/** The meal a new order most likely needs at this time of day. */
export function suggestMeal(at: number): MealType {
  const hour = new Date(at).getHours();
  return hour >= 5 && hour < 17 ? 'LUNCH' : 'DINNER';
}
