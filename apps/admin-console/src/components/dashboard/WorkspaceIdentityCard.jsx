"use client";

import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { ROLE_LABELS } from "@/config/navigation.registry";
import { Card } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

export function WorkspaceIdentityCard({ user, role, t }) {
  const domainUrl = user?.domainUrl || user?.domain_url || t("notConfigured");
  const dbRegion = user?.dbRegion || user?.db_region || "asia-east";
  const kycStatus = user?.kycStatus || user?.kyc_status || "pending";
  const accountStatus = user?.status || "active";

  const rows = [
    { label: t("domainLabel"), value: domainUrl, ltr: true },
    { label: "Data Region", value: dbRegion, ltr: true },
    { label: "Account Email", value: user?.email || "—", ltr: true },
    { label: "Access Role", value: ROLE_LABELS[role] || "Store Owner" },
  ];

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-start">
          <h2 className="text-sm font-semibold text-ink">Store workspace</h2>
          <p className="text-xs text-muted">
            Tenant isolation & compliance status.
          </p>
        </div>
        <StatusPill tone={kycStatus === "verified" ? "success" : "warning"}>
          KYC: {kycStatus}
        </StatusPill>
      </div>

      <dl className="divide-y divide-line/70 border-y border-line/70 text-xs">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <dt className="text-muted">{row.label}</dt>
            <dd
              className="truncate font-medium text-ink"
              dir={row.ltr ? "ltr" : undefined}
            >
              {row.value}
            </dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted">{t("accountStatus")}</dt>
          <dd>
            <StatusPill
              tone={accountStatus === "active" ? "success" : "warning"}
            >
              {accountStatus}
            </StatusPill>
          </dd>
        </div>
      </dl>

      <Link href="/security/sessions">
        <Button
          variant="secondary"
          size="sm"
          align="between"
          fullWidth
          className="rounded-xl"
        >
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            <span>{t("manageDevices")}</span>
          </span>
          <ArrowUpRight className="size-3.5 text-muted rtl:-scale-x-100" />
        </Button>
      </Link>
    </Card>
  );
};