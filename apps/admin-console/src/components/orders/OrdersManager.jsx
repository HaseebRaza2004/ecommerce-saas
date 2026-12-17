"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { ordersService } from "@/services/orders.service";
import { useLocale } from "@/context/LocaleContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrderRow } from "@/components/orders/OrderRow";
import { OrderStatusDrawer } from "@/components/orders/OrderStatusDrawer";
import { DeliveryPinUnlockModal } from "@/components/orders/DeliveryPinUnlockModal";

const ACTIVE_SET = new Set([
  "pending_payment",
  "pending_verification",
  "processing",
  "shipped",
  "dispatched",
  "out_for_delivery",
]);

export function OrdersManager() {
  const { t } = useLocale();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [pinOrder, setPinOrder] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    ordersService
      .list(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setOrders(
          Array.isArray(data) ? data : data?.orders || data?.items || [],
        );
        setError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [tick]);

  const reload = () => {
    setLoading(true);
    setTick((n) => n + 1);
  };

  const q = search.trim().toLowerCase();
  const visible = orders.filter((o) => {
    const matchTab =
      filter === "all" ||
      (filter === "active" && ACTIVE_SET.has(o.orderStatus)) ||
      (filter === "locked" &&
        o.isPrepaidDeliveryLocked &&
        o.orderStatus !== "delivered") ||
      (filter === "delivered" && o.orderStatus === "delivered") ||
      (filter === "cancelled" &&
        (o.orderStatus === "cancelled" || o.orderStatus === "returned"));
    if (!matchTab) return false;
    if (!q) return true;
    return (
      String(o.orderNumber || "")
        .toLowerCase()
        .includes(q) ||
      String(o.customerPhone || "")
        .toLowerCase()
        .includes(q) ||
      String(o.shippingCity || "")
        .toLowerCase()
        .includes(q)
    );
  });

  const tabs = [
    { id: "all", label: t("ordTabAll"), count: orders.length },
    {
      id: "active",
      label: t("ordTabActive"),
      count: orders.filter((o) => ACTIVE_SET.has(o.orderStatus)).length,
    },
    {
      id: "locked",
      label: t("ordPinLocked"),
      count: orders.filter(
        (o) => o.isPrepaidDeliveryLocked && o.orderStatus !== "delivered",
      ).length,
    },
    {
      id: "delivered",
      label: t("kpiDelivered"),
      count: orders.filter((o) => o.orderStatus === "delivered").length,
    },
    {
      id: "cancelled",
      label: t("ordTabCancelled"),
      count: orders.filter(
        (o) => o.orderStatus === "cancelled" || o.orderStatus === "returned",
      ).length,
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t("ordPageTitle")}
        subtitle={t("ordPageSub")}
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={reload}
            disabled={loading}
            className="rounded-full"
          >
            <RefreshCw
              className={`size-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>{t("refresh")}</span>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs tabs={tabs} activeId={filter} onChange={setFilter} />
        <div className="w-full sm:w-64">
          <Input
            icon={Search}
            placeholder={t("ordSearchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <Alert tone="error" message={error} />}

      <Card padded={false} className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">{t("ordEmpty")}</p>
        ) : (
          <div className="divide-y divide-line/70">
            {visible.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                onInspect={setSelectedOrder}
                onOpenPin={setPinOrder}
              />
            ))}
          </div>
        )}
      </Card>

      <OrderStatusDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onSaved={reload}
        onOpenPinUnlock={setPinOrder}
      />
      <DeliveryPinUnlockModal
        order={pinOrder}
        onClose={() => setPinOrder(null)}
        onUnlocked={reload}
      />
    </div>
  );
};