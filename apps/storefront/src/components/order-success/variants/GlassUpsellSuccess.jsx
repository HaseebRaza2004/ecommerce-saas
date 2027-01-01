"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { useCountdown } from "@/hooks/useCountdown";
import { DeliveryPinVault } from "../shared/DeliveryPinVault";
import { ShadowAccountUpgradeBox } from "../shared/ShadowAccountUpgradeBox";
import {
  InstantEmojiFeedback,
  OrderProgressBar,
} from "../shared/OrderProgressAndFeedback";

export function GlassUpsellSuccess({ receipt }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const [upsellDeadline] = useState(() => Date.now() + 60 * 1000);
  const timer = useCountdown(upsellDeadline);

  const { order, customer } = receipt;
  const trackUrl = `/track?orderNumber=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(customer.phone)}`;

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="sf-surface sf-border-beam space-y-6 rounded-[36px] border border-border-strong p-6 text-center sm:p-10">
        <span className="sf-check-pop mx-auto inline-flex size-16 items-center justify-center rounded-full bg-primary text-on-primary">
          <CheckCircle2 className="size-8" />
        </span>

        <div className="space-y-1.5">
          <p dir="ltr" className="font-mono text-xs font-semibold text-accent">
            {order.order_number}
          </p>
          <h1 className="sf-heading-1 font-semibold text-ink">
            {t("orderSuccess.confirmedTitle")}
          </h1>
          <p className="mx-auto max-w-md text-sm text-ink-muted">
            {t("orderSuccess.confirmedSub")}
          </p>
          <p className="pt-2 font-heading text-2xl font-bold text-ink tabular-nums">
            {formatPrice(order.grand_total)}
          </p>
        </div>

        <OrderProgressBar status={order.order_status} />

        {/* 60-Second Post-Purchase Flash Upsell Bar */}
        <div className="sf-no-print sf-surface-muted flex flex-col items-center justify-between gap-4 rounded-2xl p-5 text-start sm:flex-row">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              <Sparkles className="size-3.5" />
              <span>{t("orderSuccess.upsellBadge")}</span>
            </span>
            <p className="text-sm font-semibold text-ink">
              {timer.expired
                ? t("orderSuccess.upsellExpired")
                : t("orderSuccess.upsellTitle")}
            </p>
          </div>

          {!timer.expired ? (
            <div className="flex shrink-0 items-center gap-3">
              <span className="rounded-full bg-ink px-3 py-1.5 font-mono text-sm font-bold text-surface tabular-nums">
                00:{timer.seconds}
              </span>
              <Link href="/shop">
                <Button size="sm" variant="accent">
                  <span>{t("nav.shopNow")}</span>
                  <ArrowRight className="size-3.5 rtl:rotate-180" />
                </Button>
              </Link>
            </div>
          ) : null}
        </div>

        <div className="sf-no-print flex flex-wrap justify-center gap-3">
          <Link href={trackUrl}>
            <Button>{t("orderSuccess.trackLive")}</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">
              {t("orderSuccess.continueShopping")}
            </Button>
          </Link>
        </div>
      </div>

      {order.is_prepaid_delivery_locked ? (
        <DeliveryPinVault
          pin={order.customer_delivery_secret_pin}
          qrToken={order.customer_delivery_qr_token}
        />
      ) : null}

      <ShadowAccountUpgradeBox customer={customer} />
      <InstantEmojiFeedback />
    </section>
  );
};