"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  logisticsService,
  paymentsService,
} from "@/services/operations.service";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { PaymentVaultTab } from "@/components/operations/PaymentVaultTab";
import { CouriersTab } from "@/components/operations/CouriersTab";
import { ShippingZonesTab } from "@/components/operations/ShippingZonesTab";

export function OperationsHub() {
  const { user, can } = useAuth();
  const { t } = useLocale();
  const domain = user?.domainUrl || user?.domain_url || "";

  const canPayments = can("payments.manage");
  const canLogistics = can("logistics.manage");

  const [tab, setTab] = useState(canPayments ? "payments" : "couriers");
  const [couriers, setCouriers] = useState([]);
  const [zones, setZones] = useState([]);
  const [checkoutStatus, setCheckoutStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      canPayments
        ? paymentsService
            .getCheckoutOptions(domain, "PK", controller.signal)
            .catch(() => null)
        : Promise.resolve(null),
      canLogistics
        ? logisticsService.getCouriers(controller.signal)
        : Promise.resolve(null),
      canLogistics
        ? logisticsService.getZones(controller.signal)
        : Promise.resolve(null),
    ])
      .then(([payRes, courRes, zoneRes]) => {
        if (controller.signal.aborted) return;
        if (payRes) setCheckoutStatus(payRes);
        if (courRes)
          setCouriers(
            Array.isArray(courRes) ? courRes : courRes.couriers || [],
          );
        if (zoneRes)
          setZones(Array.isArray(zoneRes) ? zoneRes : zoneRes.zones || []);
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
  }, [canPayments, canLogistics, domain, tick]);

  const reload = () => {
    setLoading(true);
    setTick((n) => n + 1);
  };

  const tabs = [
    ...(canPayments ? [{ id: "payments", label: t("opsVaultTab") }] : []),
    ...(canLogistics
      ? [
          {
            id: "couriers",
            label: t("opsCouriersTab"),
            count: couriers.length,
          },
          { id: "zones", label: t("opsZonesTab"), count: zones.length },
        ]
      : []),
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t("opsPageTitle")}
        subtitle={t("opsPageSub")}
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

      <SegmentedTabs tabs={tabs} activeId={tab} onChange={setTab} />
      {error && <Alert tone="error" message={error} />}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          {tab === "payments" && canPayments && (
            <PaymentVaultTab
              key={tick}
              checkoutStatus={checkoutStatus}
              onSaved={reload}
            />
          )}
          {tab === "couriers" && canLogistics && (
            <CouriersTab couriers={couriers} onReload={reload} />
          )}
          {tab === "zones" && canLogistics && (
            <ShippingZonesTab
              zones={zones}
              couriers={couriers}
              onReload={reload}
            />
          )}
        </>
      )}
    </div>
  );
};