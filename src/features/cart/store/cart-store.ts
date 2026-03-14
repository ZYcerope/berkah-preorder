"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  storeId: string;
  storeSlug: string;
  productId: string;
  name: string;
  priceCents: number;
  quantity: number;
};

type CartState = {
  storeId: string | null;
  storeSlug: string | null;
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  incrementItem: (productId: string) => void;
  decrementItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      storeId: null,
      storeSlug: null,
      items: [],
      addItem: (nextItem) =>
        set((state) => {
          const switchingStore =
            state.storeId && state.storeId !== nextItem.storeId;
          const baseItems = switchingStore ? [] : state.items;
          const existing = baseItems.find(
            (item) => item.productId === nextItem.productId,
          );

          if (existing) {
            return {
              storeId: nextItem.storeId,
              storeSlug: nextItem.storeSlug,
              items: baseItems.map((item) =>
                item.productId === nextItem.productId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }

          return {
            storeId: nextItem.storeId,
            storeSlug: nextItem.storeSlug,
            items: [...baseItems, { ...nextItem, quantity: 1 }],
          };
        }),
      incrementItem: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        })),
      decrementItem: (productId) =>
        set((state) => {
          const nextItems = state.items
            .map((item) =>
              item.productId === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item,
            )
            .filter((item) => item.quantity > 0);

          return {
            storeId: nextItems[0]?.storeId ?? null,
            storeSlug: nextItems[0]?.storeSlug ?? null,
            items: nextItems,
          };
        }),
      removeItem: (productId) =>
        set((state) => {
          const nextItems = state.items.filter(
            (item) => item.productId !== productId,
          );

          return {
            storeId: nextItems[0]?.storeId ?? null,
            storeSlug: nextItems[0]?.storeSlug ?? null,
            items: nextItems,
          };
        }),
      clearCart: () =>
        set({
          storeId: null,
          storeSlug: null,
          items: [],
        }),
    }),
    {
      name: "berkah-preorder-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        storeId: state.storeId,
        storeSlug: state.storeSlug,
        items: state.items,
      }),
    },
  ),
);
