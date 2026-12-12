import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, DraftCart } from '@/types';
import { persistConfig } from './persistence';

type Drafts = Record<string, DraftCart>;

interface CartState {
  /** One draft per table ID, so carts can never mix. */
  drafts: Drafts;
  saveDraft: (draft: DraftCart) => void;
  updateItems: (tableId: string, change: (items: CartItem[]) => CartItem[]) => void;
  setNote: (tableId: string, note: string) => void;
  removeDraft: (tableId: string) => void;
  replaceDrafts: (drafts: Drafts) => void;
}

function patchDraft(drafts: Drafts, tableId: string, change: (draft: DraftCart) => Partial<DraftCart>): Drafts {
  const draft = drafts[tableId];
  if (!draft) return drafts;
  return { ...drafts, [tableId]: { ...draft, ...change(draft), updatedAt: Date.now() } };
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      drafts: {},
      saveDraft: (draft) => set((state) => ({ drafts: { ...state.drafts, [draft.tableId]: draft } })),
      updateItems: (tableId, change) =>
        set((state) => ({
          drafts: patchDraft(state.drafts, tableId, (draft) => ({ items: change(draft.items) })),
        })),
      setNote: (tableId, note) =>
        set((state) => ({ drafts: patchDraft(state.drafts, tableId, () => ({ note })) })),
      removeDraft: (tableId) =>
        set((state) => {
          const { [tableId]: _removed, ...drafts } = state.drafts;
          return { drafts };
        }),
      replaceDrafts: (drafts) => set({ drafts }),
    }),
    persistConfig('drafts', (state: CartState) => ({ drafts: state.drafts })),
  ),
);

export const useDraft = (tableId: string | undefined) =>
  useCartStore((state) => (tableId ? state.drafts[tableId] : undefined));
