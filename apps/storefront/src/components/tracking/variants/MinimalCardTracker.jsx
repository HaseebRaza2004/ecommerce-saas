"use client";

import { useState } from "react";
import { ChevronDown, MessageCircle, PackageCheck } from "lucide-react";
import { StatusPill } from "@/components/ui";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { OrderProgressBar } from "@/components/order-success/shared/OrderProgressAndFeedback";

export function MinimalCardTracker({ tracking }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const { store } = useStore();
  const [expanded, setExpanded] = useState(false);

  const items = Array.isArray(tracking.items) ? tracking.items : [];
  const waDigits = String(
    store.policies?.contactDetails?.whatsapp || store.phone || "",
  ).replace(/[^\d]/g, "");
  const waHref =
    waDigits.length >= 7
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
          `Hello ${store.storeName}, I need an update on Order ${tracking.order_number || tracking.orderNumber}.`,
        )}`
      : "";

  return (
    <div className="sf-surface space-y-6 rounded-4xl border border-border-subtle p-6 text-start sm:p-8">
      {/* 20% Upfront Hero Summary */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            {t("tracking.estimatedStatus")}
          </p>
          <h2 dir="ltr" className="font-heading text-2xl font-bold text-ink">
            {tracking.order_number || tracking.orderNumber}
          </h2>
          {tracking.tracking_number || tracking.trackingNumber ? (
            <p className="font-mono text-xs text-ink-muted" dir="ltr">
              {t("tracking.trackingNumber")}:{" "}
              {tracking.tracking_number || tracking.trackingNumber}
            </p>
          ) : null}
        </div>
        <StatusPill
          status={tracking.order_status || tracking.orderStatus || "processing"}
        />
      </div>

      <OrderProgressBar
        status={tracking.order_status || tracking.orderStatus}
      />

      {/* 80% Progressive Disclosure Toggle */}
      <div className="border-t border-border-subtle pt-4">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-semibold text-ink cursor-pointer"
        >
          <span>
            {expanded ? t("tracking.hideDetails") : t("tracking.showDetails")}
          </span>
          <ChevronDown
            className={`size-4 text-ink-muted transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {expanded ? (
          <div className="mt-4 space-y-4">
            {items.length > 0 ? (
              <ul className="divide-y divide-border-subtle rounded-2xl bg-surface-muted px-4 py-2 text-xs">
                {items.map((item, idx) => (
                  <li
                    key={item.id || idx}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="font-medium text-ink">
                      {item.quantity}x {item.title || item.productTitle}
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatPrice(item.lineTotal ?? item.unitPrice ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <PackageCheck className="size-4 text-accent" />
                <span>
                  {t("tracking.courierLabel")}:{" "}
                  {tracking.courier_name ||
                    tracking.assignedCourier ||
                    "Standard"}
                </span>
              </span>
              {tracking.grand_total || tracking.grandTotal ? (
                <span className="font-heading text-base font-bold text-ink">
                  {formatPrice(tracking.grand_total || tracking.grandTotal)}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:underline"
        >
          <MessageCircle className="size-4" />
          <span>{t("tracking.whatsappHelp")}</span>
        </a>
      ) : null}
    </div>
  );
};