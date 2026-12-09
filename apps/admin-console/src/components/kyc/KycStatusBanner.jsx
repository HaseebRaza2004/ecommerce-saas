"use client";

import { CheckCircle2, Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";

const STATUS_META = {
  verified: {
    tone: "success",
    Icon: CheckCircle2,
    titleKey: "kycVerifiedTitle",
    descKey: "kycVerifiedDesc",
  },
  under_review: {
    tone: "brand",
    Icon: Clock,
    titleKey: "kycReviewTitle",
    descKey: "kycReviewDesc",
  },
  rejected: {
    tone: "danger",
    Icon: ShieldAlert,
    titleKey: "kycRejectedTitle",
    descKey: "kycRejectedDesc",
  },
  pending: {
    tone: "warning",
    Icon: ShieldCheck,
    titleKey: "kycPendingTitle",
    descKey: "kycPendingDesc",
  },
};

export function KycStatusBanner({ statusData }) {
  const { t } = useLocale();
  const stateKey = statusData?.kyc_status || "pending";
  const meta = STATUS_META[stateKey] || STATUS_META.pending;
  const Icon = meta.Icon;

  return (
    <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5 text-start">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">
              {t(meta.titleKey)}
            </h2>
            <StatusPill tone={meta.tone}>
              {stateKey.replace("_", " ")}
            </StatusPill>
          </div>
          <p className="text-xs text-muted">{t(meta.descKey)}</p>
          {statusData?.rejection_reason && (
            <p className="pt-1 text-xs font-medium text-danger">
              Reason: {statusData.rejection_reason}
            </p>
          )}
        </div>
      </div>

      {statusData?.submitted_at && (
        <span className="shrink-0 text-xs tabular-nums text-muted">
          {new Date(statusData.submitted_at).toLocaleDateString()}
        </span>
      )}
    </Card>
  );
};