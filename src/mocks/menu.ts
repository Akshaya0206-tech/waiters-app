/**
 * DEMO MENU. Every dish, price and availability below is a sample value.
 * Replace `mockMenuItems` (and `menuCategories` if needed) with the real menu.
 */
import type { MealType, MenuCategory, MenuCategoryId, MenuItem } from '@/types';
import { rupees } from '@/utils/money';

export const menuCategories: MenuCategory[] = [
  { id: 'starters', name: 'Starters' },
  { id: 'biryani', name: 'Biryani' },
  { id: 'main-course', name: 'Main Course' },
  { id: 'gravy', name: 'Gravy' },
  { id: 'breads', name: 'Breads' },
  { id: 'rice-noodles', name: 'Rice & Noodles' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'desserts', name: 'Desserts' },
];

const LUNCH: MealType[] = ['LUNCH'];
const DINNER: MealType[] = ['DINNER'];
const BOTH: MealType[] = ['LUNCH', 'DINNER'];

interface DishOptions {
  aliases?: string[];
  popular?: boolean;
  available?: boolean;
}

function dish(
  name: string,
  code: string,
  priceInRupees: number,
  categoryId: MenuCategoryId,
  meals: MealType[],
  diet: 'veg' | 'non-veg',
  { aliases = [], popular = false, available = true }: DishOptions = {},
): MenuItem {
  return {
    id: `dish-${code.toLowerCase()}`,
    code,
    name,
    aliases,
    pricePaise: rupees(priceInRupees),
    categoryId,
    meals,
    isVeg: diet === 'veg',
    isAvailable: available,
    isPopular: popular,
  };
}

export const mockMenuItems: MenuItem[] = [
  dish('Veg Meals', 'VM01', 120, 'main-course', LUNCH, 'veg', { aliases: ['thali', 'saapadu', 'full meals'], popular: true }),
  dish('Non-Veg Meals', 'NVM01', 180, 'main-course', LUNCH, 'non-veg', { aliases: ['nonveg thali', 'saapadu'] }),
  dish('Chicken Biryani', 'CB01', 180, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani'], popular: true }),
  dish('Mutton Biryani', 'MB01', 260, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani', 'goat'], popular: true }),
  dish('Egg Biryani', 'EB01', 140, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani', 'muttai'] }),
  dish('Veg Biryani', 'VB01', 130, 'biryani', BOTH, 'veg', { aliases: ['briyani', 'biriyani'] }),
  dish('Chicken 65', 'C6501', 150, 'starters', BOTH, 'non-veg', { aliases: ['c65'], popular: true }),
  dish('Gobi Manchurian', 'GM01', 130, 'starters', BOTH, 'veg', { aliases: ['cauliflower'] }),
  dish('Fish Fry', 'FF01', 190, 'starters', BOTH, 'non-veg', { aliases: ['meen varuval'], available: false }),
  dish('Pepper Chicken', 'PC01', 210, 'starters', BOTH, 'non-veg', { aliases: ['milagu kozhi'] }),
  dish('Paneer Tikka', 'PT01', 180, 'starters', BOTH, 'veg', { aliases: ['panner', 'cottage cheese'] }),
  dish('Paneer Butter Masala', 'PBM01', 160, 'gravy', BOTH, 'veg', { aliases: ['pbm', 'panner'], popular: true }),
  dish('Butter Chicken', 'BC01', 240, 'gravy', BOTH, 'non-veg', { aliases: ['murgh makhani'] }),
  dish('Chicken Gravy', 'CG01', 180, 'gravy', DINNER, 'non-veg', { aliases: ['chicken curry', 'kuzhambu'] }),
  dish('Dal Fry', 'DF01', 120, 'gravy', BOTH, 'veg', { aliases: ['dhal', 'lentil'] }),
  dish('Curd Rice', 'CR01', 80, 'main-course', LUNCH, 'veg', { aliases: ['thayir sadam'] }),
  dish('Lemon Rice', 'LR01', 90, 'main-course', LUNCH, 'veg', { aliases: ['elumichai sadam'] }),
  dish('Parotta', 'PR01', 30, 'breads', DINNER, 'veg', { aliases: ['paratha', 'porotta', 'barotta'], popular: true }),
  dish('Butter Naan', 'BN01', 45, 'breads', DINNER, 'veg', { aliases: ['nan'] }),
  dish('Garlic Naan', 'GN01', 55, 'breads', DINNER, 'veg', { aliases: ['nan'] }),
  dish('Chapati', 'CH01', 25, 'breads', DINNER, 'veg', { aliases: ['chapathi', 'roti'] }),
  dish('Chicken Fried Rice', 'CFR01', 160, 'rice-noodles', DINNER, 'non-veg', { popular: true }),
  dish('Veg Fried Rice', 'VFR01', 130, 'rice-noodles', DINNER, 'veg'),
  dish('Chicken Noodles', 'CN01', 170, 'rice-noodles', DINNER, 'non-veg', { aliases: ['chowmein'] }),
  dish('Veg Noodles', 'VN01', 140, 'rice-noodles', DINNER, 'veg', { aliases: ['chowmein'] }),
  dish('Lime Juice', 'LJ01', 40, 'beverages', BOTH, 'veg', { aliases: ['lemon juice', 'nimbu pani'], popular: true }),
  dish('Fresh Lime Soda', 'FLS01', 60, 'beverages', BOTH, 'veg', { aliases: ['lemon soda'] }),
  dish('Water Bottle', 'WB01', 20, 'beverages', BOTH, 'veg', { aliases: ['mineral water'] }),
  dish('Gulab Jamun', 'GJ01', 60, 'desserts', BOTH, 'veg', { aliases: ['jamoon', 'sweet'] }),
  dish('Ice Cream', 'IC01', 80, 'desserts', BOTH, 'veg', { aliases: ['icecream'] }),
];
