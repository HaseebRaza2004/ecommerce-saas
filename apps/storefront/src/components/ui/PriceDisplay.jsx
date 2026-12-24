"use client";

import { useCurrency } from "@/context/CurrencyContext";

export function PriceDisplay({
  price,
  compareAtPrice = null,
  size = "md",
  className = "",
}) {
  const { formatPrice } = useCurrency();
  const base = Number(price || 0);
  const compare = Number(compareAtPrice || 0);
  const hasDiscount = compare > base && base > 0;
  const discountPct = hasDiscount
    ? Math.round(((compare - base) / compare) * 100)
    : 0;

  const sizeClass =
    size === "lg" ? "text-xl" : size === "sm" ? "text-xs" : "text-sm";

  return (
    <div
      className={`inline-flex flex-wrap items-baseline gap-2 tabular-nums ${className}`}
    >
      <span className={`font-semibold text-ink ${sizeClass}`}>
        {formatPrice(base)}
      </span>
      {hasDiscount ? (
        <>
          <span className="text-xs text-ink-muted line-through">
            {formatPrice(compare)}
          </span>
          <span className="rounded-ui bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent">
            -{discountPct}%
          </span>
        </>
      ) : null}
    </div>
  );
};