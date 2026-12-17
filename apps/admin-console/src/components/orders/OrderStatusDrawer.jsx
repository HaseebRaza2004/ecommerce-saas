"use client";

import { useState } from "react";
import { KeyRound, Link2, Truck } from "lucide-react";
import { ordersService } from "@/services/orders.service";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { StatusPill } from "@/components/ui/StatusPill";

const ORDER_STATUS_OPTIONS = [
  { value: "pending_payment", label: "Pending Payment" },
  { value: "pending_verification", label: "Pending Verification" },
  { value: "processing", label: "Processing / Packing" },
  { value: "shipped", label: "Shipped" },
  { value: "dispatched", label: "Dispatched" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled (Restores Stock)" },
  { value: "returned", label: "Returned (Restores Stock)" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function OrderDrawerBody({ order, onClose, onSaved, onOpenPinUnlock }) {
  const { can } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();

  const canManage = can("orders.manage");
  const canVerify = can("orders.verify_delivery");
  const isLocked =
    Boolean(order.isPrepaidDeliveryLocked) && order.orderStatus !== "delivered";

  const [form, setForm] = useState({
    orderStatus: order.orderStatus || "processing",
    paymentStatus: order.paymentStatus || "pending",
    trackingNumber: order.trackingNumber || "",
    shippingLabelUrl: order.shippingLabelUrl || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const allowedStatuses = isLocked
    ? ORDER_STATUS_OPTIONS.filter((o) => o.value !== "delivered")
    : ORDER_STATUS_OPTIONS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await ordersService.updateStatus(order.id, {
        orderStatus: form.orderStatus,
        paymentStatus: form.paymentStatus,
        ...(form.trackingNumber.trim()
          ? { trackingNumber: form.trackingNumber.trim() }
          : {}),
        ...(form.shippingLabelUrl.trim()
          ? { shippingLabelUrl: form.shippingLabelUrl.trim() }
          : {}),
      });
      showToast({
        title: t("ordSaveStatus"),
        message: `${order.orderNumber} updated.`,
        tone: "success",
      });
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-start">
      <dl className="divide-y divide-line/70 rounded-2xl border border-line bg-surface-subtle/35 px-4 text-xs">
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-muted">Order Total</dt>
          <dd className="font-semibold tabular-nums text-ink">
            {order.baseCurrency || "PKR"}{" "}
            {Number(order.grandTotal || 0).toLocaleString()}
          </dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-muted">Payment Method</dt>
          <dd className="font-medium capitalize text-ink">
            {String(
              order.paymentMethod || order.paymentCategory || "—",
            ).replaceAll("_", " ")}
          </dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-muted">Customer Phone</dt>
          <dd className="tabular-nums text-ink" dir="ltr">
            {order.customerPhone || "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="shrink-0 text-muted">Destination</dt>
          <dd className="truncate text-ink">
            {[order.shippingCity, order.shippingCountry]
              .filter(Boolean)
              .join(", ") || "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <dt className="text-muted">Delivery Lock</dt>
          <dd>
            <StatusPill tone={isLocked ? "warning" : "success"}>
              {isLocked
                ? t("ordPinLocked")
                : order.deliveryVerifiedAt
                  ? t("ordPinUnlocked")
                  : "Standard"}
            </StatusPill>
          </dd>
        </div>
      </dl>

      {isLocked && (
        <div className="space-y-2.5">
          <Alert tone="warning" message={t("ordAntiScamNote")} />
          {canVerify && (
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => {
                onClose?.();
                onOpenPinUnlock?.(order);
              }}
              className="rounded-full"
            >
              <KeyRound className="size-4" />
              <span>{t("ordUnlockTitle")}</span>
            </Button>
          )}
        </div>
      )}

      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border-t border-line pt-4"
          autoComplete="off"
          noValidate
        >
          {error && <Alert tone="error" message={error} />}
          <Dropdown
            label={t("ordStatusLabel")}
            align="start"
            value={form.orderStatus}
            onChange={(v) => setForm((p) => ({ ...p, orderStatus: v }))}
            options={allowedStatuses}
          />
          <Dropdown
            label={t("ordPayStatusLabel")}
            align="start"
            value={form.paymentStatus}
            onChange={(v) => setForm((p) => ({ ...p, paymentStatus: v }))}
            options={PAYMENT_STATUS_OPTIONS}
          />
          <Input
            label={t("ordTrackingLabel")}
            icon={Truck}
            forceLtr
            placeholder="DHL-99887766"
            value={form.trackingNumber}
            onChange={(e) =>
              setForm((p) => ({ ...p, trackingNumber: e.target.value }))
            }
          />
          <Input
            label={t("ordLabelUrl")}
            icon={Link2}
            forceLtr
            placeholder="https://cdn.../label.pdf"
            value={form.shippingLabelUrl}
            onChange={(e) =>
              setForm((p) => ({ ...p, shippingLabelUrl: e.target.value }))
            }
          />
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={busy}
            className="rounded-full"
          >
            {t("ordSaveStatus")}
          </Button>
        </form>
      )}
    </div>
  );
}

export function OrderStatusDrawer({
  order,
  onClose,
  onSaved,
  onOpenPinUnlock,
}) {
  const { t } = useLocale();

  return (
    <SlideOverDrawer
      open={Boolean(order?.id)}
      onClose={onClose}
      title={order?.orderNumber || t("navOrders")}
      subtitle={t("ordDrawerSub")}
    >
      {order?.id && (
        <OrderDrawerBody
          key={order.id}
          order={order}
          onClose={onClose}
          onSaved={onSaved}
          onOpenPinUnlock={onOpenPinUnlock}
        />
      )}
    </SlideOverDrawer>
  );
};