"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useCartStore } from "@/store/useCartStore";

export function InlineCartStepper({
  product,
  variant,
  compact = false,
  className = "",
}) {
  const { store } = useStore();
  const { t } = useLocale();
  const { pushToast } = useToast();
  const isClient = useIsClient();

  const addItem = useCartStore((s) => s.addItem);
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const rawQty = useCartStore(
    (s) => s.items.find((i) => i.variantId === variant.id)?.quantity || 0,
  );

  // Zero-trust geo Catalogue Mode: strictly hide ordering controls
  if (store.geo.catalogueOnly) return null;

  const qty = isClient ? rawQty : 0;
  const isSoldOut = product.trackInventory && variant.stockCount <= 0;
  const atMaxStock = product.trackInventory && qty >= variant.stockCount;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut) return;
    addItem({
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      title: product.title,
      variantTitle: variant.title,
      sku: variant.sku,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      imageUrl: variant.imageUrl || product.primaryImage,
      stockCount: variant.stockCount,
      trackInventory: product.trackInventory,
      weightGrams: variant.weightGrams,
    });
    pushToast({
      title: t("products.addedToast"),
      description: `${product.title} · ${variant.title}`,
      tone: "success",
      duration: 2200,
    });
  };

  if (isSoldOut) {
    return (
      <span
        className={`sf-btn inline-flex h-10 items-center justify-center bg-surface-muted px-4 text-xs font-medium text-ink-muted ${className}`}
      >
        {t("products.outOfStock")}
      </span>
    );
  }

  if (qty > 0) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`sf-btn sf-stepper-pop inline-flex h-10 items-center justify-between gap-1 bg-primary p-1 text-on-primary tabular-nums ${
          compact ? "min-w-24" : "w-full"
        } ${className}`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            decrementItem(variant.id);
          }}
          aria-label={
            qty === 1 ? t("products.removeItem") : t("products.decreaseQty")
          }
          className="inline-flex size-8 items-center justify-center rounded-full bg-surface/15 text-on-primary transition-transform active:scale-90 hover:bg-surface/25 cursor-pointer"
        >
          {qty === 1 ? (
            <Trash2 className="size-3.5" />
          ) : (
            <Minus className="size-3.5" />
          )}
        </button>

        <span className="min-w-6 text-center text-xs font-semibold">{qty}</span>

        <button
          type="button"
          disabled={atMaxStock}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            incrementItem(variant.id);
          }}
          aria-label={t("products.increaseQty")}
          className="inline-flex size-8 items-center justify-center rounded-full bg-surface/15 text-on-primary transition-transform active:scale-90 hover:bg-surface/25 disabled:opacity-35 cursor-pointer"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={t("products.addToCart")}
      className={`sf-btn sf-sheen-btn inline-flex h-10 items-center justify-center gap-2 bg-primary text-xs font-semibold tracking-wide text-on-primary transition-transform active:scale-[0.97] cursor-pointer ${
        compact ? "size-10 px-0" : "w-full px-4 uppercase tracking-[0.12em]"
      } ${className}`}
    >
      {compact ? (
        <Plus className="size-4" />
      ) : (
        <>
          <ShoppingBag className="size-3.5 shrink-0" />
          <span>{t("products.addToCart")}</span>
        </>
      )}
    </button>
  );
};