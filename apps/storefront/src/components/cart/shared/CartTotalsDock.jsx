"use client";

import Link from "next/link";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";

export function CartTotalsDock({ pricing, onCheckoutClick }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();

  return (
    <div className="space-y-3 border-t border-border-subtle pt-4 text-start">
      <div className="space-y-1.5 text-xs tabular-nums">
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
          <span>{t("cart.shipping")}</span>
          <span className="font-medium text-ink">
            {pricing.isFreeShipping
              ? t("common.free")
              : pricing.shippingData
                ? formatPrice(pricing.shippingTotal)
                : t("cart.calculatedAtCheckout")}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border-subtle pt-3 tabular-nums">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            {t("cart.total")}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-ink-muted">
            {pricing.loading ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>{t("cart.syncing")}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-3 text-accent" />
                <span>
                  {pricing.isServerVerified
                    ? t("cart.serverVerified")
                    : t("cart.demoPreviewPricing")}
                </span>
              </>
            )}
          </p>
        </div>

        <p className="font-heading text-xl font-bold text-ink">
          {formatPrice(pricing.finalTotal)}
        </p>
      </div>

      <Link
        href="/checkout"
        onClick={onCheckoutClick}
        className="sf-btn sf-sheen-btn inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
      >
        <span>{t("cart.proceedCheckout")}</span>
        <ArrowRight className="size-4 rtl:rotate-180" />
      </Link>
    </div>
  );
};