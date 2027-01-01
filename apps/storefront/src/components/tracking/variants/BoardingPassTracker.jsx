"use client";

import { useState } from "react";
import { ChevronDown, Plane } from "lucide-react";
import { StatusPill } from "@/components/ui";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { OrderProgressBar } from "@/components/order-success/shared/OrderProgressAndFeedback";

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 2];

export function BoardingPassTracker({ tracking }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const [expanded, setExpanded] = useState(false);

  const destCity =
    tracking.shipping_address?.city || tracking.shippingAddress?.city || "DST";
  const destCode =
    String(destCity)
      .replace(/[^a-z]/gi, "")
      .slice(0, 3)
      .toUpperCase() || "DST";
  const items = Array.isArray(tracking.items) ? tracking.items : [];

  return (
    <div className="sf-surface overflow-hidden rounded-4xl border border-border-strong text-start">
      {/* Top Flight Route Header */}
      <div className="bg-primary p-6 text-on-primary sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <span dir="ltr" className="font-mono text-xs opacity-80">
            {tracking.order_number || tracking.orderNumber}
          </span>
          <StatusPill
            status={
              tracking.order_status || tracking.orderStatus || "processing"
            }
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-heading text-3xl font-bold tracking-wider sm:text-4xl">
              {t("tracking.originCode")}
            </p>
            <p className="text-[11px] opacity-75">Fulfillment</p>
          </div>

          <div className="flex flex-1 items-center gap-2 px-2">
            <span className="h-px flex-1 border-t border-dashed border-on-primary/45" />
            <Plane className="size-5 shrink-0 text-accent rtl:-scale-x-100" />
            <span className="h-px flex-1 border-t border-dashed border-on-primary/45" />
          </div>

          <div className="text-end">
            <p className="font-heading text-3xl font-bold tracking-wider sm:text-4xl">
              {destCode}
            </p>
            <p className="text-[11px] opacity-75">{destCity}</p>
          </div>
        </div>
      </div>

      {/* Perforated Tear-Off Divider */}
      <div className="relative flex items-center py-3">
        <span
          className="absolute -inset-s-3 size-6 rounded-full bg-surface-muted"
          aria-hidden="true"
        />
        <div className="sf-ticket-perforation mx-4 flex-1" />
        <span
          className="absolute -inset-e-3 size-6 rounded-full bg-surface-muted"
          aria-hidden="true"
        />
      </div>

      {/* Bottom Stub: Timeline + Barcode + Collapsible 80% Details */}
      <div className="space-y-5 px-6 pt-2 pb-6 sm:px-8">
        <OrderProgressBar
          status={tracking.order_status || tracking.orderStatus}
        />

        {/* Stylized Courier Barcode */}
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface-muted px-4 py-3">
          <div className="flex h-10 items-stretch gap-1" aria-hidden="true">
            {BARCODE_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                className="bg-ink"
                style={{ width: `${w * 2}px` }}
              />
            ))}
          </div>
          <span
            dir="ltr"
            className="font-mono text-[11px] tracking-[0.22em] text-ink-muted"
          >
            {tracking.tracking_number ||
              tracking.trackingNumber ||
              tracking.order_number ||
              tracking.orderNumber}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-between border-t border-border-subtle pt-4 text-xs font-semibold text-ink cursor-pointer"
        >
          <span>
            {expanded ? t("tracking.hideDetails") : t("tracking.showDetails")}
          </span>
          <ChevronDown
            className={`size-4 text-ink-muted transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {expanded && items.length > 0 ? (
          <ul className="divide-y divide-border-subtle text-xs">
            {items.map((item, idx) => (
              <li key={item.id || idx} className="flex justify-between py-2">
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
      </div>
    </div>
  );
};