"use client";

import { Banknote, Package, ShoppingBag, Users } from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import { Skeleton } from "@/components/ui/Skeleton";

function formatMoney(amount, currency = "PKR") {
  const num = Number(amount || 0);
  return `${currency} ${num.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function DashboardKpiGrid({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  const currency = stats?.currency || "PKR";
  const orders = stats?.orders || {};
  const catalog = stats?.catalog || {};
  const customers = stats?.customers || {};
  const lowStock = Number(catalog.low_stock_variants || 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Realized Revenue"
        icon={Banknote}
        value={formatMoney(orders.realized_revenue_pkr, currency)}
        pill="Settled"
        pillTone="success"
        meta={`Gross ${formatMoney(orders.gross_order_value_pkr, currency)}`}
      />
      <MetricCard
        label="Total Orders"
        icon={ShoppingBag}
        value={Number(orders.total_orders || 0).toLocaleString()}
        pill={`${orders.active_pending_orders || 0} pending`}
        pillTone="brand"
        meta={`${orders.delivered_orders || 0} delivered`}
      />
      <MetricCard
        label="Active Catalog"
        icon={Package}
        value={Number(catalog.total_products || 0).toLocaleString()}
        pill={lowStock > 0 ? `${lowStock} low stock` : "Stock healthy"}
        pillTone={lowStock > 0 ? "warning" : "success"}
        meta="Published SKUs"
      />
      <MetricCard
        label="Customers"
        icon={Users}
        value={Number(customers.total_customers || 0).toLocaleString()}
        pill={`${customers.registered_customers || 0} registered`}
        pillTone="neutral"
        meta="Including guest accounts"
      />
    </div>
  );
};