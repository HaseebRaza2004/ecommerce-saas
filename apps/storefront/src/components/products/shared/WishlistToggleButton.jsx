"use client";

import { Heart } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useWishlistStore } from "@/store/useWishlistStore";

export function WishlistToggleButton({ productId, className = "" }) {
  const { t } = useLocale();
  const isClient = useIsClient();
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const rawSaved = useWishlistStore((s) => s.productIds.includes(productId));
  const saved = isClient ? rawSaved : false;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={
        saved ? t("products.wishlistRemove") : t("products.wishlistAdd")
      }
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface/85 text-ink backdrop-blur-md transition-transform active:scale-90 hover:bg-surface cursor-pointer ${className}`}
    >
      <Heart
        className={`size-4 transition-colors ${
          saved ? "sf-heart-pop fill-accent text-accent" : "text-ink"
        }`}
        strokeWidth={1.8}
      />
    </button>
  );
};