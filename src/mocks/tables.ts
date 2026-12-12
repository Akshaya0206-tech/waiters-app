import type { RestaurantTable } from '@/types';

/**
 * Table configuration. Status is not stored here: a table is occupied only
 * because an active order in `orders.ts` points at it.
 */
export const mockTables: RestaurantTable[] = [
  { id: 'T01', label: 'T01', area: 'AC', seats: 2 },
  { id: 'T02', label: 'T02', area: 'AC', seats: 4 },
  { id: 'T03', label: 'T03', area: 'AC', seats: 4 },
  { id: 'T04', label: 'T04', area: 'AC', seats: 6 },
  { id: 'T05', label: 'T05', area: 'AC', seats: 4 },
  { id: 'T06', label: 'T06', area: 'AC', seats: 4 },
  { id: 'T07', label: 'T07', area: 'NON_AC', seats: 2 },
  { id: 'T08', label: 'T08', area: 'NON_AC', seats: 4 },
  { id: 'T09', label: 'T09', area: 'NON_AC', seats: 6 },
  { id: 'T10', label: 'T10', area: 'NON_AC', seats: 4 },
  { id: 'T11', label: 'T11', area: 'NON_AC', seats: 4 },
  { id: 'T12', label: 'T12', area: 'NON_AC', seats: 2 },
];
