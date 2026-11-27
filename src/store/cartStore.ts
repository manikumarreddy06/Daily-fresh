// ============================================================
// FreshCart — Cart Store (Zustand + AsyncStorage)
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  apartmentId: string | null;

  addItem: (product: Product, qty: number) => void;
  updateQuantity: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setApartment: (id: string) => void;

  // Computed
  totalItems: () => number;
  subtotalPaise: () => number;
  regularItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      apartmentId: null,

      addItem: (product, qty) => {
        const { items } = get();
        const existing = items.find((i) => i.product.id === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.product.id === product.id
                ? { ...i, quantity: i.quantity + qty }
                : i,
            ),
          });
        } else {
          set({
            items: [
              ...items,
              {
                product,
                quantity: qty,
                purchaseType: 'regular',
                unitPricePaise: product.regularPricePaise,
              },
            ],
          });
        }
      },

      updateQuantity: (productId, qty) => {
        if (qty <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.product.id === productId
              ? { ...i, quantity: qty }
              : i,
          ),
        });
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((i) => i.product.id !== productId),
        });
      },

      clearCart: () => set({ items: [] }),
      setApartment: (id) => set({ apartmentId: id }),

      totalItems: () => get().items.reduce((s, i) => s + i.quantity, 0),
      subtotalPaise: () =>
        get().items.reduce(
          (s, i) => s + i.unitPricePaise * i.quantity,
          0,
        ),
      regularItemCount: () => get().items.length,
    }),
    {
      name: 'freshcart-cart',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
