import { create } from 'zustand';
import type { MenuCategory, MenuItem } from '@/types';

interface MenuState {
  categories: MenuCategory[];
  items: MenuItem[];
  setMenu: (categories: MenuCategory[], items: MenuItem[]) => void;
}

export const useMenuStore = create<MenuState>()((set) => ({
  categories: [],
  items: [],
  setMenu: (categories, items) => set({ categories, items }),
}));
