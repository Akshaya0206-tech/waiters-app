import { useMemo } from 'react';
import { cartTotal, resolveCart } from '@/features/cart/cartLogic';
import { useDraft } from '@/stores/cartStore';
import { useMenuStore } from '@/stores/menuStore';

/** A table's draft joined with the menu, plus its totals. */
export function useCartSummary(tableId: string) {
  const draft = useDraft(tableId);
  const menu = useMenuStore((state) => state.items);
  return useMemo(() => {
    const lines = resolveCart(draft?.items ?? [], menu);
    return {
      draft,
      lines,
      quantity: lines.reduce((sum, line) => sum + line.item.quantity, 0),
      totalPaise: cartTotal(lines),
    };
  }, [draft, menu]);
}
