"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { analyticsService } from "@/services/analytics.service";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { DashboardKpiGrid } from "@/components/dashboard/DashboardKpiGrid";
import { OrderPipelineCard } from "@/components/dashboard/OrderPipelineCard";
import { WorkspaceIdentityCard } from "@/components/dashboard/WorkspaceIdentityCard";

const ANALYTICS_ROLES = new Set([
  "saas_super_admin",
  "super_merchant",
  "store_manager",
]);

export function DashboardOverview() {
  const { user, role } = useAuth();
  const { locale, t } = useLocale();
  const canViewStats = ANALYTICS_ROLES.has(role || "super_merchant");

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(canViewStats);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!canViewStats) return undefined;
    const controller = new AbortController();
    analyticsService
      .getDashboard(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setStats(data);
          setError("");
        }
      })
      .catch((err) => {
        if (
          !controller.signal.aborted &&
          err?.name !== "AbortError" &&
          err?.status !== 403
        )
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [canViewStats]);

  const handleRefresh = async () => {
    if (!canViewStats) return;
    setLoading(true);
    setError("");
    try {
      setStats(await analyticsService.getDashboard());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const storeName = user?.storeName || user?.store_name || "Commercia";
  const todayLabel = new Date().toLocaleDateString(
    locale === "en" ? "en-US" : locale,
    {
      weekday: "long",
      month: "short",
      day: "numeric",
    },
  );

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={`${t("goodDay")} ${storeName}`}
        subtitle={`${todayLabel} · ${t("workspaceSub")}`}
        actions={
          canViewStats && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="rounded-full"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>{t("refresh")}</span>
            </Button>
          )
        }
      />
      {error && <Alert tone="error" message={error} />}
      {canViewStats && <DashboardKpiGrid stats={stats} loading={loading} />}
      <div
        className={`grid grid-cols-1 gap-5 ${canViewStats ? "lg:grid-cols-5" : ""}`}
      >
        {canViewStats && (
          <div className="lg:col-span-3">
            <OrderPipelineCard stats={stats} loading={loading} />
          </div>
        )}
        <div className={canViewStats ? "lg:col-span-2" : "max-w-xl"}>
          <WorkspaceIdentityCard user={user} role={role} t={t} />
        </div>
      </div>
    </div>
  );
};