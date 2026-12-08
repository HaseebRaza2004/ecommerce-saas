"use client";

import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export function OrderPipelineCard({ stats, loading }) {
  const { t } = useLocale();
  const orders = stats?.orders || {};
  const total = Math.max(1, Number(orders.total_orders || 0));

  const rows = [
    {
      label: t("pipelineDelivered"),
      count: Number(orders.delivered_orders || 0),
      bar: "bg-success",
    },
    {
      label: t("pipelinePending"),
      count: Number(orders.active_pending_orders || 0),
      bar: "bg-brand",
    },
    {
      label: t("pipelineCancelled"),
      count: Number(orders.cancelled_or_returned || 0),
      bar: "bg-danger",
    },
  ];

  return (
    <Card className="flex flex-col justify-between gap-5">
      <div className="space-y-1 text-start">
        <h2 className="text-sm font-semibold text-ink">{t("pipelineTitle")}</h2>
        <p className="text-xs text-muted">{t("pipelineSub")}</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const pct = orders.total_orders
              ? Math.round((row.count / total) * 100)
              : 0;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{row.label}</span>
                  <span className="tabular-nums text-muted">
                    <strong className="font-semibold text-ink">
                      {row.count}
                    </strong>{" "}
                    · {pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${row.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-line pt-3.5 text-xs text-muted">
        <span>{t("pipelineTotal")}</span>
        <span className="font-semibold tabular-nums text-ink">
          {Number(orders.total_orders || 0).toLocaleString()} {t("ordersUnit")}
        </span>
      </div>
    </Card>
  );
};