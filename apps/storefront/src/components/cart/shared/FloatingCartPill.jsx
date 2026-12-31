"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";

export function FloatingCartPill({ count = 0, total = 0, label = "", onOpen }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();

  if (count <= 0) return null;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="sf-sheen-btn fixed bottom-20 inset-s-1/2 z-40 inline-flex h-12 -translate-x-1/2 items-center gap-3 rounded-full bg-primary px-4 text-xs font-semibold text-on-primary transition-transform hover:scale-[1.03] active:scale-95 rtl:translate-x-1/2 md:bottom-5 cursor-pointer"
    >
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent tabular-nums">
        {count}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <ShoppingBag className="size-3.5" />
        <span>{label || t("cart.viewCart")}</span>
      </span>
      <span className="h-4 w-px bg-on-primary/25" aria-hidden="true" />
      <span className="font-heading text-sm font-bold tabular-nums">
        {formatPrice(total)}
      </span>
      <ArrowRight className="size-4 rtl:rotate-180" />
    </button>
  );
};