"use client";

import Image from "next/image";
import { Loader2, ShieldCheck, Truck } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { CartPromoShippingBox } from "@/components/cart/shared/CartPromoShippingBox";

export function CheckoutSummaryCard({ items = [], pricing }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();

  return (
    <aside className="sf-surface space-y-5 rounded-3xl border border-border-subtle p-5 text-start sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="sf-heading-3 font-semibold text-ink">
          {t("checkout.summaryTitle")}
        </h2>
        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-ink tabular-nums">
          {items.reduce((sum, i) => sum + i.quantity, 0)} {t("cart.itemsLabel")}
        </span>
      </div>

      <ul className="max-h-64 space-y-3 overflow-y-auto pe-1">
        {items.map((item) => (
          <li key={item.variantId} className="flex items-center gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              ) : null}
              <span className="absolute inset-e-1 top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-on-primary tabular-nums">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-xs font-semibold text-ink">
                {item.title}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {item.variantTitle}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-ink tabular-nums">
              {formatPrice(Number(item.price || 0) * item.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <CartPromoShippingBox pricing={pricing} showShippingEstimator={false} />

      <div className="space-y-2 border-t border-border-subtle pt-4 text-xs tabular-nums">
        <div className="flex items-center justify-between text-ink-muted">
          <span>{t("cart.subtotal")}</span>
          <span className="font-medium text-ink">
            {formatPrice(pricing.subtotal)}
          </span>
        </div>

        {pricing.discountTotal > 0 ? (
          <div className="flex items-center justify-between text-accent">
            <span>{t("cart.discount")}</span>
            <span className="font-semibold">
              -{formatPrice(pricing.discountTotal)}
            </span>
          </div>
        ) : null}

        <div className="flex items-center justify-between text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="size-3.5 text-accent" />
            <span>{t("cart.shipping")}</span>
          </span>
          <span className="font-medium text-ink">
            {pricing.isFreeShipping
              ? t("common.free")
              : formatPrice(pricing.shippingTotal)}
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-border-subtle pt-4 tabular-nums">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            {t("cart.total")}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-muted">
            {pricing.loading ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>{t("cart.syncing")}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-3.5 text-accent" />
                <span>
                  {pricing.isServerVerified
                    ? t("cart.serverVerified")
                    : t("cart.demoPreviewPricing")}
                </span>
              </>
            )}
          </p>
        </div>
        <p className="font-heading text-2xl font-bold text-ink">
          {formatPrice(pricing.finalTotal)}
        </p>
      </div>
    </aside>
  );
};