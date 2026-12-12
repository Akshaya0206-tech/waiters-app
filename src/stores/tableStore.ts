import { create } from 'zustand';
import type { RestaurantTable } from '@/types';

interface TableState {
  /** Configuration only. See `features/tables/tableLogic` for live status. */
  tables: RestaurantTable[];
  setTables: (tables: RestaurantTable[]) => void;
}

export const useTableStore = create<TableState>()((set) => ({
  tables: [],
  setTables: (tables) => set({ tables }),
}));

export const useTable = (tableId: string | undefined) =>
  useTableStore((state) => state.tables.find((table) => table.id === tableId));
