"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { analyticsService } from "@/services/analytics.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";

const TIERS = [
  {
    id: "basic",
    name: "Basic",
    monthly: "PKR 4,900",
    yearly: "PKR 49,000",
    perks: [
      "Local storefront & auto-SEO",
      "Guest checkout & shadow accounts",
      "Standard R2 media uploads",
    ],
  },
  {
    id: "standard",
    name: "Standard",
    monthly: "PKR 12,900",
    yearly: "PKR 129,000",
    popular: true,
    perks: [
      "Global geo-blocking & live FX",
      "Promo codes & multi-rate variants",
      "Hybrid couriers & BYOK vault",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: "PKR 29,900",
    yearly: "PKR 299,000",
    perks: [
      "Multi-branch POS & Staff RBAC",
      "Native sales ledger & webhooks",
      "White-label mobile app CI/CD",
    ],
  },
];

export function SubscriptionPlanTab() {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [sub, setSub] = useState(null);
  const [cycle, setCycle] = useState("monthly");
  const [pendingTier, setPendingTier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    analyticsService
      .getSubscription(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSub(data);
        if (data?.billingCycle || data?.billing_cycle)
          setCycle(data.billingCycle || data.billing_cycle);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const confirmPlanSwitch = async () => {
    if (!pendingTier) return;
    setError("");
    setSaving(true);
    try {
      const updated = await analyticsService.updateSubscription({
        planName: pendingTier.id,
        billingCycle: cycle,
      });
      setSub(updated);
      setPendingTier(null);
      showToast({
        title: t("tabSubscription"),
        message: `Switched to ${pendingTier.name} (${cycle}).`,
        tone: "success",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-72 w-full rounded-2xl" />;

  const activePlan = (sub?.planName || sub?.plan_name || "basic").toLowerCase();
  const nextDate = sub?.nextBillingDate || sub?.next_billing_date;

  return (
    <div className="space-y-5 text-start">
      {error && <Alert tone="error" message={error} />}
      <Alert tone="info" message={t("subDevBillingNote")} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-muted">{t("subCurrentPlan")}:</span>
          <StatusPill tone="brand">{activePlan.toUpperCase()}</StatusPill>
          {nextDate && (
            <span className="text-xs tabular-nums text-muted">
              {t("subNextBilling")}: {new Date(nextDate).toLocaleDateString()}
            </span>
          )}
        </div>
        <SegmentedTabs
          activeId={cycle}
          onChange={setCycle}
          tabs={[
            { id: "monthly", label: t("subCycleMonthly") },
            { id: "yearly", label: t("subCycleYearly") },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {TIERS.map((tier) => {
          const isCurrent = activePlan === tier.id;
          return (
            <Card
              key={tier.id}
              className={`flex flex-col justify-between gap-5 ${tier.popular ? "border-brand/50 ring-1 ring-brand/20" : ""}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-ink">
                    {tier.name}
                  </h3>
                  {tier.popular && (
                    <StatusPill tone="brand" dot={false}>
                      <Sparkles className="size-3" /> Popular
                    </StatusPill>
                  )}
                </div>
                <p className="text-2xl font-semibold tracking-tight tabular-nums text-ink">
                  {cycle === "yearly" ? tier.yearly : tier.monthly}
                  <span className="ms-1 text-xs font-normal text-muted">
                    /{cycle === "yearly" ? "yr" : "mo"}
                  </span>
                </p>
                <ul className="space-y-2 border-t border-line/70 pt-3 text-xs text-muted">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant={
                  isCurrent ? "soft" : tier.popular ? "primary" : "secondary"
                }
                size="md"
                fullWidth
                disabled={isCurrent}
                onClick={() => setPendingTier(tier)}
                className="rounded-full"
              >
                {isCurrent ? t("subActiveBtn") : t("subUpgradeBtn")}
              </Button>
            </Card>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(pendingTier)}
        onClose={() => setPendingTier(null)}
        onConfirm={confirmPlanSwitch}
        tone="warning"
        title={`${t("subConfirmTitle")} ${pendingTier?.name || ""}?`}
        description={t("subConfirmDesc")}
        confirmLabel={t("subUpgradeBtn")}
        cancelLabel={t("cancel")}
        loading={saving}
      />
    </div>
  );
};