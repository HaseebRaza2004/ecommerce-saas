"use client";

import { Sparkles, Truck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";

export function FreeShippingMeter({
  subtotal = 0,
  isFreeShipping = false,
  remaining = 0,
  hasShippingQuote = false,
}) {
  const { t } = useLocale();
  const { formatPrice } = useCurrency();

  if (!hasShippingQuote) return null;
  if (!isFreeShipping && remaining <= 0) return null;

  const target = isFreeShipping ? subtotal : subtotal + remaining;
  const progressPct = isFreeShipping
    ? 100
    : target > 0
      ? Math.min(96, Math.max(8, Math.round((subtotal / target) * 100)))
      : 0;

  return (
    <div className="sf-surface-muted rounded-2xl p-3.5 text-start">
      <div className="flex items-center gap-2 text-xs font-medium text-ink">
        {isFreeShipping ? (
          <Sparkles className="size-4 shrink-0 text-accent" />
        ) : (
          <Truck className="size-4 shrink-0 text-primary" />
        )}
        <span className="tabular-nums">
          {isFreeShipping
            ? t("cart.freeShippingUnlocked")
            : t("cart.freeShippingAway").replace(
                "{{amount}}",
                formatPrice(remaining),
              )}
        </span>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="sf-stock-bar h-full rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
};