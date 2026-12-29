"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useWishlistStore = create(
  persist(
    (set) => ({
      productIds: [],
      recentlyViewedSlugs: [],

      toggleWishlist: (productId) =>
        set((state) => {
          const exists = state.productIds.includes(productId);
          return {
            productIds: exists
              ? state.productIds.filter((id) => id !== productId)
              : [...state.productIds, productId],
          };
        }),

      trackViewed: (slug) =>
        set((state) => {
          if (!slug) return state;
          const next = [
            slug,
            ...state.recentlyViewedSlugs.filter((s) => s !== slug),
          ];
          return { recentlyViewedSlugs: next.slice(0, 12) };
        }),
    }),
    {
      name: "sf_guest_wishlist_v1",
      partialize: (state) => ({
        productIds: state.productIds,
        recentlyViewedSlugs: state.recentlyViewedSlugs,
      }),
    },
  ),
);