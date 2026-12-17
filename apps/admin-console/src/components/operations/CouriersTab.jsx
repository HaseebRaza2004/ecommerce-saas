"use client";

import { useState } from "react";
import { Lock, MapPin, Plus, Truck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { CourierFormDrawer } from "@/components/operations/CourierFormDrawer";

export function CouriersTab({ couriers = [], onReload }) {
  const { t } = useLocale();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setDrawerOpen(true)}
          className="rounded-full px-4"
        >
          <Plus className="size-3.5" />
          <span>{t("opsAddCourier")}</span>
        </Button>
      </div>

      <Card padded={false} className="overflow-hidden">
        {couriers.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">
            {t("opsCouriersEmpty")}
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {couriers.map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3.5 text-start">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Truck className="size-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {c.displayName}
                      </p>
                      <StatusPill tone="brand" dot={false}>
                        {c.providerCode}
                      </StatusPill>
                      <StatusPill
                        tone={c.isActive !== false ? "success" : "neutral"}
                      >
                        {c.isActive !== false ? t("statusActive") : "Paused"}
                      </StatusPill>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                      {c.pickupAddress?.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" /> {c.pickupAddress.city},{" "}
                          {c.pickupAddress.country}
                        </span>
                      )}
                      {c.autoTriggerPickup && <span>Auto-pickup ON</span>}
                    </div>
                  </div>
                </div>
                <StatusPill
                  tone="neutral"
                  dot={false}
                  className="self-start sm:self-center"
                >
                  <Lock className="size-3" /> AES-256 Vault
                </StatusPill>
              </div>
            ))}
          </div>
        )}
      </Card>

      <CourierFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={onReload}
      />
    </div>
  );
};