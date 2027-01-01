"use client";

import Link from "next/link";
import { CheckCircle2, Copy, MessageCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { useToast } from "@/context/ToastContext";
import { DeliveryPinVault } from "../shared/DeliveryPinVault";
import { ShadowAccountUpgradeBox } from "../shared/ShadowAccountUpgradeBox";
import {
  InstantEmojiFeedback,
  OrderProgressBar,
} from "../shared/OrderProgressAndFeedback";

export function PaperReceiptSuccess({ receipt }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const { store } = useStore();
  const { pushToast } = useToast();

  const { order, customer, itemsSnapshot } = receipt;
  const trackUrl = `/track?orderNumber=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(customer.phone)}`;

  const copyId = () => {
    navigator.clipboard?.writeText(order.order_number);
    pushToast({
      title: t("checkout.copied"),
      description: order.order_number,
      tone: "info",
    });
  };

  return (
    <section className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
      {/* Left 7 Cols: Celebration + PIN Vault + Shadow Upgrade */}
      <div className="space-y-6 lg:col-span-7">
        <div className="sf-surface space-y-5 rounded-3xl border border-border-subtle p-6 text-start sm:p-8">
          <div className="flex items-center gap-4">
            <span className="sf-check-pop inline-flex size-13 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
              <CheckCircle2 className="size-7" />
            </span>
            <div>
              <h1 className="sf-heading-2 font-semibold text-ink">
                {t("orderSuccess.confirmedTitle")}
              </h1>
              <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
                {t("orderSuccess.confirmedSub")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-muted px-4 py-3">
            <div className="text-xs">
              <span className="text-ink-muted">
                {t("orderSuccess.orderNumber")}:{" "}
              </span>
              <strong dir="ltr" className="font-mono text-sm text-ink">
                {order.order_number}
              </strong>
            </div>
            <div className="sf-no-print flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={copyId}>
                <Copy className="size-3.5" />
                <span>{t("checkout.copy")}</span>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => window.print()}
              >
                <Printer className="size-3.5" />
                <span>{t("orderSuccess.printInvoice")}</span>
              </Button>
            </div>
          </div>

          <OrderProgressBar status={order.order_status} />

          <div className="flex items-center gap-2.5 rounded-2xl bg-primary-soft px-4 py-3 text-xs font-medium text-primary">
            <MessageCircle className="size-4 shrink-0" />
            <span>{t("orderSuccess.whatsappNotice")}</span>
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

        <div className="sf-no-print flex flex-wrap gap-3">
          <Link href={trackUrl}>
            <Button size="md">{t("orderSuccess.trackLive")}</Button>
          </Link>
          <Link href="/shop">
            <Button size="md" variant="outline">
              {t("orderSuccess.continueShopping")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Right 5 Cols: Tactile 3D Paper Receipt with Zigzag Edge */}
      <div className="lg:col-span-5">
        <div className="sf-surface sf-receipt-zigzag rounded-t-3xl border border-b-0 border-border-strong p-6 text-start">
          <div className="border-b border-dashed border-border-strong pb-4 text-center">
            <p className="font-heading text-lg font-bold uppercase tracking-[0.2em] text-ink">
              {store.storeName}
            </p>
            <p dir="ltr" className="mt-1 font-mono text-xs text-ink-muted">
              {order.order_number}
            </p>
          </div>

          <ul className="divide-y divide-dashed divide-border-subtle py-4 text-xs">
            {itemsSnapshot.map((item) => (
              <li
                key={item.variantId}
                className="flex items-start justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {item.quantity}x {item.title}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {item.variantTitle}
                  </p>
                </div>
                <span className="shrink-0 font-mono font-semibold text-ink tabular-nums">
                  {formatPrice(Number(item.price || 0) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-dashed border-border-strong pt-4 text-xs tabular-nums">
            <div className="flex justify-between text-ink-muted">
              <span>{t("cart.subtotal")}</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {Number(order.discount_total || 0) > 0 ? (
              <div className="flex justify-between text-accent">
                <span>{t("cart.discount")}</span>
                <span>-{formatPrice(order.discount_total)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-muted">
              <span>{t("cart.shipping")}</span>
              <span>{formatPrice(order.shipping_total)}</span>
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-3 font-heading text-base font-bold text-ink">
              <span>{t("cart.total")}</span>
              <span>{formatPrice(order.grand_total)}</span>
            </div>
          </div>

          {order.assigned_courier ? (
            <p className="mt-4 rounded-xl bg-surface-muted px-3 py-2 text-center font-mono text-[11px] text-ink-muted">
              {t("tracking.courierLabel")}: {order.assigned_courier}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
};