import { awaitsTableRelease } from '@/features/orders/orderLogic';
import { displayStatus, findOrderHoldingTable } from '@/features/orders/orderSelectors';
import { t } from '@/i18n';
import type { Order, RestaurantTable, TableArea, TableStatus, Timestamp } from '@/types';

/** The only place table status comes from: the order holding the table. */
export function deriveTableStatus(order: Order | undefined): TableStatus {
  if (!order) return 'AVAILABLE';
  switch (displayStatus(order)) {
    case 'PENDING':
      return 'OCCUPIED';
    case 'SERVING':
      return 'SERVING';
    case 'READY':
      return 'READY_TO_BILL';
    case 'BILLING':
      return 'BILLING';
    case 'COMPLETED':
      if (!awaitsTableRelease(order)) return 'AVAILABLE';
      return order.cleaningStartedAt ? 'CLEANING' : 'PAID';
    default:
      return 'AVAILABLE';
  }
}

export interface TableView {
  table: RestaurantTable;
  order: Order | undefined;
  status: TableStatus;
  /** Start of the visit, or of the paid or cleaning stage after it. */
  since: Timestamp | undefined;
}

export function selectTableViews(tables: RestaurantTable[], orders: Order[]): TableView[] {
  return tables.map((table) => {
    const order = findOrderHoldingTable(orders, table.id);
    const since = order?.cleaningStartedAt ?? order?.closedAt ?? order?.createdAt;
    return { table, order, status: deriveTableStatus(order), since };
  });
}

export function countTables(views: TableView[]) {
  const available = views.filter((view) => view.status === 'AVAILABLE').length;
  return { total: views.length, available, active: views.length - available };
}

export const areaLabel = (area: TableArea) => t(area === 'AC' ? 'AC Hall' : 'Non-AC Hall');
