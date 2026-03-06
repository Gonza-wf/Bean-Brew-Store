import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GrindType, Product } from '../data/products';

export type GrindOrNone = GrindType | 'none';

export interface CartItem {
  /** Composite key: productId::grind — prevents merging same coffee with different grinds */
  cartKey: string;
  productId: string;
  grind: GrindOrNone;
  quantity: number;
}

interface AddItemResult {
  success: boolean;
  reason?: 'out_of_stock' | 'max_stock';
}

interface CartStore {
  items: CartItem[];
  /** Pass the full Product to validate stock before adding */
  addItem: (product: Product, grind?: GrindOrNone, qty?: number) => AddItemResult;
  removeItem: (cartKey: string) => void;
  updateQty: (cartKey: string, delta: number, product?: Product) => void;
  clearCart: () => void;
  totalCount: () => number;
}

function makeKey(productId: string, grind: GrindOrNone): string {
  return `${productId}::${grind}`;
}

/** Convert stock to comparable units: grams → kg cap doesn't matter; units → units */
function stockInCartUnits(product: Product): number {
  // For coffee (gr), 1 bag = 250g. For accessories, unit = 1.
  return product.stockUnit === 'gr' ? Math.floor(product.stock / 250) : product.stock;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, grind = 'none', qty = 1) => {
        const key = makeKey(product.id, grind);
        const maxUnits = stockInCartUnits(product);

        if (maxUnits <= 0) {
          return { success: false, reason: 'out_of_stock' };
        }

        const state = get();
        const existing = state.items.find(i => i.cartKey === key);
        const currentQty = existing?.quantity ?? 0;

        if (currentQty + qty > maxUnits) {
          return { success: false, reason: 'max_stock' };
        }

        set(s => {
          const ex = s.items.find(i => i.cartKey === key);
          if (ex) {
            return {
              items: s.items.map(i =>
                i.cartKey === key ? { ...i, quantity: i.quantity + qty } : i,
              ),
            };
          }
          return {
            items: [
              ...s.items,
              { cartKey: key, productId: product.id, grind, quantity: qty },
            ],
          };
        });

        return { success: true };
      },

      removeItem: (cartKey) =>
        set(state => ({ items: state.items.filter(i => i.cartKey !== cartKey) })),

      updateQty: (cartKey, delta, product) => {
        set(state => {
          const item = state.items.find(i => i.cartKey === cartKey);
          if (!item) return state;

          const newQty = item.quantity + delta;

          // Enforce stock ceiling if product is provided
          if (delta > 0 && product) {
            const maxUnits = stockInCartUnits(product);
            if (newQty > maxUnits) return state;
          }

          return {
            items: state.items
              .map(i => (i.cartKey === cartKey ? { ...i, quantity: newQty } : i))
              .filter(i => i.quantity > 0),
          };
        });
      },

      clearCart: () => set({ items: [] }),

      totalCount: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
    }),
    { name: 'bean-brew-cart' },
  ),
);
