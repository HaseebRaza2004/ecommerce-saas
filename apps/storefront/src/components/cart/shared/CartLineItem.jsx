"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { useCartStore } from "@/store/useCartStore";

export function CartLineItem({ item, onNavigate }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const { pushToast } = useToast();
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const removeItem = useCartStore((s) => s.removeItem);

  const atMax =
    item.trackInventory &&
    Number.isFinite(item.stockCount) &&
    item.quantity >= item.stockCount;

  const handleRemove = () => {
    removeItem(item.variantId);
    pushToast({
      title: t("cart.removedToast"),
      description: item.title,
      tone: "info",
      duration: 2200,
    });
  };

  return (
    <div className="sf-surface-muted flex items-center gap-3.5 rounded-2xl p-3 text-start">
      <Link
        href={`/product/${item.slug}`}
        onClick={onNavigate}
        className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-surface"
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="72px"
            className="object-cover"
          />
        ) : null}
      </Link>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${item.slug}`}
            onClick={onNavigate}
            className="line-clamp-1 font-heading text-sm font-semibold text-ink hover:text-primary"
          >
            {item.title}
          </Link>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={t("products.removeItem")}
            className="shrink-0 rounded-full p-1 text-ink-muted transition-colors hover:bg-surface hover:text-accent cursor-pointer"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>

        <p className="truncate text-[11px] text-ink-muted">
          {item.variantTitle}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold text-ink tabular-nums sm:text-sm">
            {formatPrice(Number(item.price || 0) * item.quantity)}
          </span>

          <div className="inline-flex h-8 items-center gap-1 rounded-full bg-surface p-0.5 tabular-nums">
            <button
              type="button"
              onClick={() => decrementItem(item.variantId)}
              aria-label={t("products.decreaseQty")}
              className="inline-flex size-7 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              <Minus className="size-3" />
            </button>
            <span className="min-w-5 text-center text-xs font-semibold text-ink">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={atMax}
              onClick={() => incrementItem(item.variantId)}
              aria-label={t("products.increaseQty")}
              className="inline-flex size-7 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-muted disabled:opacity-35 cursor-pointer"
            >
              <Plus className="size-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};