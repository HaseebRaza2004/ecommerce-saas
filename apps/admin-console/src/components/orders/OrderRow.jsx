"use client";

import { KeyRound, SlidersHorizontal } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

function getStatusTone(status) {
  if (status === "delivered") return "success";
  if (status === "cancelled" || status === "returned") return "danger";
  if (status === "pending_payment" || status === "pending_verification")
    return "warning";
  return "brand";
}

export function OrderRow({ order, onInspect, onOpenPin }) {
  const { can } = useAuth();
  const { t } = useLocale();
  const isLocked =
    Boolean(order.isPrepaidDeliveryLocked) && order.orderStatus !== "delivered";

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:px-5">
      <div className="min-w-0 flex-1 space-y-1 text-start">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="font-mono text-sm font-semibold text-ink" dir="ltr">
            {order.orderNumber || order.id?.slice(0, 8)}
          </span>
          <StatusPill tone={getStatusTone(order.orderStatus)}>
            {String(order.orderStatus || "pending").replaceAll("_", " ")}
          </StatusPill>
          {isLocked && (
            <StatusPill tone="warning">{t("ordPinLocked")}</StatusPill>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs tabular-nums text-muted">
          <span className="font-semibold text-ink">
            {order.baseCurrency || "PKR"}{" "}
            {Number(order.grandTotal || 0).toLocaleString()}
          </span>
          <span className="capitalize">
            {String(order.paymentStatus || "pending")}
          </span>
          {order.shippingCity && <span>{order.shippingCity}</span>}
          {order.createdAt && (
            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isLocked && can("orders.verify_delivery") && (
          <Button
            variant="soft"
            size="xs"
            onClick={() => onOpenPin(order)}
            className="rounded-full"
          >
            <KeyRound className="size-3.5" />
            <span className="hidden sm:inline">PIN</span>
          </Button>
        )}
        <Button
          variant="secondary"
          size="xs"
          onClick={() => onInspect(order)}
          className="rounded-full"
        >
          <SlidersHorizontal className="size-3.5" />
          <span className="hidden sm:inline">{t("ordManageBtn")}</span>
        </Button>
      </div>
    </div>
  );
};