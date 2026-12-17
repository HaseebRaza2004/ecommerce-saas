"use client";

import { useState } from "react";
import { Calculator, Globe, Plus } from "lucide-react";
import { logisticsService } from "@/services/operations.service";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { Alert } from "@/components/ui/Alert";
import { ZoneFormDrawer } from "@/components/operations/ZoneFormDrawer";

export function ShippingZonesTab({ zones = [], couriers = [], onReload }) {
  const { user } = useAuth();
  const { t } = useLocale();
  const domain = user?.domainUrl || user?.domain_url || "";

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sim, setSim] = useState({
    country: "PK",
    city: "Karachi",
    totalWeightGrams: "1500",
    cartSubtotal: "4500",
  });
  const [quote, setQuote] = useState(null);
  const [simError, setSimError] = useState("");
  const [simBusy, setSimBusy] = useState(false);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setSimError("");
    setQuote(null);
    setSimBusy(true);
    try {
      const res = await logisticsService.calculateShipping(
        {
          country: sim.country.trim().toUpperCase(),
          city: sim.city.trim(),
          totalWeightGrams: Number(sim.totalWeightGrams || 500),
          cartSubtotal: Number(sim.cartSubtotal || 0),
        },
        domain,
      );
      setQuote(res);
    } catch (err) {
      setSimError(err.message);
    } finally {
      setSimBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setDrawerOpen(true)}
          className="rounded-full px-4"
        >
          <Plus className="size-3.5" />
          <span>{t("opsAddZone")}</span>
        </Button>
      </div>

      <Card padded={false} className="overflow-hidden">
        {zones.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">
            {t("opsZonesEmpty")}
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {zones.map((z) => (
              <div
                key={z.id}
                className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3 text-start">
                  <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Globe className="size-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {z.zoneName}
                      </p>
                      <StatusPill tone="brand" dot={false}>
                        {String(z.calculationType || "flat_rate").replaceAll(
                          "_",
                          " ",
                        )}
                      </StatusPill>
                      <StatusPill tone="neutral" dot={false}>
                        P{z.priority ?? 1}
                      </StatusPill>
                    </div>
                    <p className="truncate text-xs tabular-nums text-muted">
                      Countries: {(z.countries || []).join(", ") || "*"}
                      {Array.isArray(z.cities) && z.cities.length > 0
                        ? ` · Cities: ${z.cities.join(", ")}`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-start text-xs tabular-nums sm:text-end">
                  <p className="font-semibold text-ink">
                    {z.calculationType === "free_shipping"
                      ? "Free"
                      : `PKR ${Number(z.flatRate || 0).toLocaleString()}`}
                  </p>
                  {z.freeShippingMinOrder && (
                    <p className="text-[11px] text-muted">
                      Free ≥ PKR{" "}
                      {Number(z.freeShippingMinOrder).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-4 text-start">
        <div className="flex items-center gap-2">
          <Calculator className="size-4 text-brand" />
          <h3 className="text-sm font-semibold text-ink">{t("opsSimTitle")}</h3>
        </div>
        <form
          onSubmit={handleSimulate}
          className="grid grid-cols-2 gap-3 lg:grid-cols-5"
          noValidate
        >
          <Input
            label="Country"
            forceLtr
            maxLength={2}
            value={sim.country}
            onChange={(e) =>
              setSim((p) => ({ ...p, country: e.target.value.toUpperCase() }))
            }
          />
          <Input
            label="City"
            value={sim.city}
            onChange={(e) => setSim((p) => ({ ...p, city: e.target.value }))}
          />
          <Input
            label="Weight (g)"
            type="number"
            forceLtr
            min="1"
            value={sim.totalWeightGrams}
            onChange={(e) =>
              setSim((p) => ({ ...p, totalWeightGrams: e.target.value }))
            }
          />
          <Input
            label="Cart (PKR)"
            type="number"
            forceLtr
            min="0"
            value={sim.cartSubtotal}
            onChange={(e) =>
              setSim((p) => ({ ...p, cartSubtotal: e.target.value }))
            }
          />
          <div className="col-span-2 flex items-end lg:col-span-1">
            <Button
              type="submit"
              variant="secondary"
              size="md"
              fullWidth
              loading={simBusy}
              className="rounded-xl"
            >
              {t("opsSimBtn")}
            </Button>
          </div>
        </form>
        {simError && <Alert tone="error" message={simError} />}
        {quote && (
          <Alert
            tone="success"
            title={`${quote.zone_name || "Matched Zone"} · ${quote.courier_name || quote.courier_code || ""}`}
            message={
              quote.is_free_shipping
                ? "Qualifies for FREE shipping!"
                : `Live Shipping Quote: PKR ${Number(quote.shipping_total || 0).toLocaleString()}`
            }
          />
        )}
      </Card>

      <ZoneFormDrawer
        open={drawerOpen}
        couriers={couriers}
        onClose={() => setDrawerOpen(false)}
        onSaved={onReload}
      />
    </div>
  );
};