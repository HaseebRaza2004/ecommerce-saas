"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      promoCode: "",
      shippingDestination: { country: "PK", city: "Karachi" },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      setPromoCode: (code) =>
        set({
          promoCode: String(code || "")
            .trim()
            .toUpperCase(),
        }),

      setShippingDestination: (dest) =>
        set((s) => ({
          shippingDestination: {
            country: String(dest?.country || s.shippingDestination.country)
              .trim()
              .toUpperCase(),
            city: String(dest?.city ?? s.shippingDestination.city).trim(),
          },
        })),

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variantId === item.variantId,
          );
          const maxStock =
            item.trackInventory && Number.isFinite(item.stockCount)
              ? Math.max(0, item.stockCount)
              : Infinity;

          if (maxStock === 0) return state;

          if (existing) {
            const nextQty = Math.min(maxStock, existing.quantity + 1);
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: nextQty }
                  : i,
              ),
            };
          }

          return {
            items: [...state.items, { ...item, quantity: 1 }],
          };
        }),

      incrementItem: (variantId) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.variantId !== variantId) return i;
            const max =
              i.trackInventory && Number.isFinite(i.stockCount)
                ? i.stockCount
                : Infinity;
            return { ...i, quantity: Math.min(max, i.quantity + 1) };
          }),
        })),

      decrementItem: (variantId) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: i.quantity - 1 }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),

      clearCart: () => set({ items: [], promoCode: "" }),
    }),
    {
      name: "sf_guest_cart_v1",
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
        shippingDestination: state.shippingDestination,
      }),
    },
  ),
);