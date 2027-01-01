"use client";

import Link from "next/link";
import { CheckCircle2, MapPin, Printer, Truck } from "lucide-react";
import { Button } from "@/components/ui";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { DeliveryPinVault } from "../shared/DeliveryPinVault";
import { ShadowAccountUpgradeBox } from "../shared/ShadowAccountUpgradeBox";
import {
  InstantEmojiFeedback,
  OrderProgressBar,
} from "../shared/OrderProgressAndFeedback";

export function BentoTrackerSuccess({ receipt }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const { order, customer, address, itemsSnapshot } = receipt;
  const trackUrl = `/track?orderNumber=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(customer.phone)}`;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Bento Cell 1: Status Hero (7 Cols) */}
        <div className="sf-surface flex flex-col justify-between gap-6 rounded-3xl border border-border-subtle p-6 text-start sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-4">
            <span className="sf-check-pop inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-on-primary">
              <CheckCircle2 className="size-6" />
            </span>
            <div>
              <p
                dir="ltr"
                className="font-mono text-xs font-semibold text-accent"
              >
                {order.order_number}
              </p>
              <h1 className="sf-heading-2 font-semibold text-ink">
                {t("orderSuccess.confirmedTitle")}
              </h1>
            </div>
          </div>

          <OrderProgressBar status={order.order_status} />

          <div className="sf-no-print flex flex-wrap gap-2.5">
            <Link href={trackUrl}>
              <Button size="sm">{t("orderSuccess.trackLive")}</Button>
            </Link>
            <Button size="sm" variant="outline" onClick={() => window.print()}>
              <Printer className="size-3.5" />
              <span>{t("orderSuccess.printInvoice")}</span>
            </Button>
          </div>
        </div>

        {/* Bento Cell 2: Delivery Destination Pin Widget (5 Cols) */}
        <div className="sf-surface-muted relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl p-6 text-start lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink">
              <MapPin className="size-3.5 text-accent" />
              <span>
                {address.city}, {address.country}
              </span>
            </span>
            <Truck className="size-5 text-primary" />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-ink-muted">{address.streetAddress}</p>
            <p className="text-xs font-semibold text-ink">
              {order.assigned_courier || t("checkout.shippingAutoSelected")}
            </p>
          </div>

          <div className="flex items-end justify-between border-t border-border-subtle pt-3 tabular-nums">
            <span className="text-xs text-ink-muted">{t("cart.total")}</span>
            <span className="font-heading text-xl font-bold text-ink">
              {formatPrice(order.grand_total)}
            </span>
          </div>
        </div>
      </div>

      {order.is_prepaid_delivery_locked ? (
        <DeliveryPinVault
          pin={order.customer_delivery_secret_pin}
          qrToken={order.customer_delivery_qr_token}
        />
      ) : null}

      {/* Bento Cell 3: Items Summary Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {itemsSnapshot.map((item) => (
          <div
            key={item.variantId}
            className="sf-surface flex items-center justify-between gap-3 rounded-2xl border border-border-subtle p-4 text-start"
          >
            <div className="min-w-0">
              <p className="line-clamp-1 text-xs font-semibold text-ink">
                {item.quantity}x {item.title}
              </p>
              <p className="text-[11px] text-ink-muted">{item.variantTitle}</p>
            </div>
            <span className="shrink-0 text-xs font-bold text-ink tabular-nums">
              {formatPrice(Number(item.price || 0) * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ShadowAccountUpgradeBox customer={customer} />
        <InstantEmojiFeedback />
      </div>
    </section>
  );
};