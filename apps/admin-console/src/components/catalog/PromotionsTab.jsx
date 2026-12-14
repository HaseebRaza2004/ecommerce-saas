"use client";

import { useState } from "react";
import { Plus, Tag } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { PromotionFormDrawer } from "@/components/catalog/PromotionFormDrawer";

export function PromotionsTab({ promotions, onReload }) {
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
          <span>{t("promoAddBtn")}</span>
        </Button>
      </div>

      <Card padded={false} className="overflow-hidden">
        {promotions.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">
            {t("promoEmpty")}
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {promotions.map((promo) => {
              const disc =
                promo.discountType === "percentage"
                  ? `${Number(promo.discountValue)}% OFF`
                  : `PKR ${Number(promo.discountValue).toLocaleString()} OFF`;
              return (
                <div
                  key={promo.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3 text-start">
                    <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Tag className="size-4" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className="font-mono text-sm font-semibold text-ink"
                          dir="ltr"
                        >
                          {promo.code || promo.type?.replaceAll("_", " ")}
                        </p>
                        <StatusPill tone="brand" dot={false}>
                          {disc}
                        </StatusPill>
                        {promo.canStack && (
                          <StatusPill tone="warning" dot={false}>
                            Stackable
                          </StatusPill>
                        )}
                      </div>
                      <p className="text-xs tabular-nums text-muted">
                        Used: {promo.usedCount ?? 0} / {promo.usageLimit ?? "∞"}
                        {promo.expiresAt
                          ? ` · Ends ${new Date(promo.expiresAt).toLocaleDateString()}`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <PromotionFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSaved={onReload}
      />
    </div>
  );
};