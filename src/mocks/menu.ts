/**
 * DEMO MENU. Every dish, price and availability below is a sample value.
 * Replace `mockMenuItems` (and `menuCategories` if needed) with the real menu.
 */
import type { MealType, MenuCategory, MenuCategoryId, MenuItem } from '@/types';
import { rupees } from '@/utils/money';

export const menuCategories: MenuCategory[] = [
  { id: 'starters', name: 'Starters', nameTa: 'ஸ்டார்டர்கள்' },
  { id: 'biryani', name: 'Biryani', nameTa: 'பிரியாணி' },
  { id: 'main-course', name: 'Main Course', nameTa: 'சாப்பாடு' },
  { id: 'gravy', name: 'Gravy', nameTa: 'கிரேவி' },
  { id: 'breads', name: 'Breads', nameTa: 'ரொட்டி வகைகள்' },
  { id: 'rice-noodles', name: 'Rice & Noodles', nameTa: 'ரைஸ் & நூடுல்ஸ்' },
  { id: 'beverages', name: 'Beverages', nameTa: 'பானங்கள்' },
  { id: 'desserts', name: 'Desserts', nameTa: 'இனிப்புகள்' },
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
  nameTa: string,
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
    nameTa,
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
  dish('Veg Meals', 'சைவ சாப்பாடு', 'VM01', 120, 'main-course', LUNCH, 'veg', { aliases: ['thali', 'saapadu', 'full meals'], popular: true }),
  dish('Non-Veg Meals', 'அசைவ சாப்பாடு', 'NVM01', 180, 'main-course', LUNCH, 'non-veg', { aliases: ['nonveg thali', 'saapadu'] }),
  dish('Chicken Biryani', 'சிக்கன் பிரியாணி', 'CB01', 180, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani'], popular: true }),
  dish('Mutton Biryani', 'மட்டன் பிரியாணி', 'MB01', 260, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani', 'goat'], popular: true }),
  dish('Egg Biryani', 'முட்டை பிரியாணி', 'EB01', 140, 'biryani', BOTH, 'non-veg', { aliases: ['briyani', 'biriyani', 'muttai'] }),
  dish('Veg Biryani', 'வெஜ் பிரியாணி', 'VB01', 130, 'biryani', BOTH, 'veg', { aliases: ['briyani', 'biriyani'] }),
  dish('Chicken 65', 'சிக்கன் 65', 'C6501', 150, 'starters', BOTH, 'non-veg', { aliases: ['c65'], popular: true }),
  dish('Gobi Manchurian', 'கோபி மஞ்சூரியன்', 'GM01', 130, 'starters', BOTH, 'veg', { aliases: ['cauliflower'] }),
  dish('Fish Fry', 'மீன் வறுவல்', 'FF01', 190, 'starters', BOTH, 'non-veg', { aliases: ['meen varuval'], available: false }),
  dish('Pepper Chicken', 'மிளகு கோழி', 'PC01', 210, 'starters', BOTH, 'non-veg', { aliases: ['milagu kozhi'] }),
  dish('Paneer Tikka', 'பன்னீர் டிக்கா', 'PT01', 180, 'starters', BOTH, 'veg', { aliases: ['panner', 'cottage cheese'] }),
  dish('Paneer Butter Masala', 'பன்னீர் பட்டர் மசாலா', 'PBM01', 160, 'gravy', BOTH, 'veg', { aliases: ['pbm', 'panner'], popular: true }),
  dish('Butter Chicken', 'பட்டர் சிக்கன்', 'BC01', 240, 'gravy', BOTH, 'non-veg', { aliases: ['murgh makhani'] }),
  dish('Chicken Gravy', 'சிக்கன் கிரேவி', 'CG01', 180, 'gravy', DINNER, 'non-veg', { aliases: ['chicken curry', 'kuzhambu'] }),
  dish('Dal Fry', 'தால் ஃப்ரை', 'DF01', 120, 'gravy', BOTH, 'veg', { aliases: ['dhal', 'lentil'] }),
  dish('Curd Rice', 'தயிர் சாதம்', 'CR01', 80, 'main-course', LUNCH, 'veg', { aliases: ['thayir sadam'] }),
  dish('Lemon Rice', 'எலுமிச்சை சாதம்', 'LR01', 90, 'main-course', LUNCH, 'veg', { aliases: ['elumichai sadam'] }),
  dish('Parotta', 'பரோட்டா', 'PR01', 30, 'breads', DINNER, 'veg', { aliases: ['paratha', 'porotta', 'barotta'], popular: true }),
  dish('Butter Naan', 'பட்டர் நான்', 'BN01', 45, 'breads', DINNER, 'veg', { aliases: ['nan'] }),
  dish('Garlic Naan', 'பூண்டு நான்', 'GN01', 55, 'breads', DINNER, 'veg', { aliases: ['nan'] }),
  dish('Chapati', 'சப்பாத்தி', 'CH01', 25, 'breads', DINNER, 'veg', { aliases: ['chapathi', 'roti'] }),
  dish('Chicken Fried Rice', 'சிக்கன் ஃப்ரைட் ரைஸ்', 'CFR01', 160, 'rice-noodles', DINNER, 'non-veg', { popular: true }),
  dish('Veg Fried Rice', 'வெஜ் ஃப்ரைட் ரைஸ்', 'VFR01', 130, 'rice-noodles', DINNER, 'veg'),
  dish('Chicken Noodles', 'சிக்கன் நூடுல்ஸ்', 'CN01', 170, 'rice-noodles', DINNER, 'non-veg', { aliases: ['chowmein'] }),
  dish('Veg Noodles', 'வெஜ் நூடுல்ஸ்', 'VN01', 140, 'rice-noodles', DINNER, 'veg', { aliases: ['chowmein'] }),
  dish('Lime Juice', 'எலுமிச்சை ஜூஸ்', 'LJ01', 40, 'beverages', BOTH, 'veg', { aliases: ['lemon juice', 'nimbu pani'], popular: true }),
  dish('Fresh Lime Soda', 'லைம் சோடா', 'FLS01', 60, 'beverages', BOTH, 'veg', { aliases: ['lemon soda'] }),
  dish('Water Bottle', 'தண்ணீர் பாட்டில்', 'WB01', 20, 'beverages', BOTH, 'veg', { aliases: ['mineral water'] }),
  dish('Gulab Jamun', 'குலாப் ஜாமூன்', 'GJ01', 60, 'desserts', BOTH, 'veg', { aliases: ['jamoon', 'sweet'] }),
  dish('Ice Cream', 'ஐஸ்கிரீம்', 'IC01', 80, 'desserts', BOTH, 'veg', { aliases: ['icecream'] }),
];
