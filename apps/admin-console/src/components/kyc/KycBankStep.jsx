"use client";

import { Building2, Landmark, UserCheck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export function KycBankStep({ bank, errors, onPatch }) {
  const { t } = useLocale();

  return (
    <Card className="space-y-4 text-start">
      <div>
        <h2 className="text-sm font-semibold text-ink">{t("kycStep3Title")}</h2>
        <p className="mt-0.5 text-xs text-muted">{t("kycStep3Sub")}</p>
      </div>

      <Alert tone="info" message={t("kycVaultNote")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={t("kycBankName")}
          icon={Building2}
          placeholder="Meezan Bank"
          value={bank.bankName}
          onChange={(e) => onPatch({ bankName: e.target.value })}
          error={errors.bankName}
        />
        <Input
          label={t("kycAccountTitle")}
          icon={UserCheck}
          placeholder="M. Haseeb Raza"
          value={bank.accountTitle}
          onChange={(e) => onPatch({ accountTitle: e.target.value })}
          error={errors.accountTitle}
        />
      </div>

      <Input
        label={t("kycIbanLabel")}
        icon={Landmark}
        forceLtr
        placeholder="PK36MEZN0001234567890102"
        value={bank.iban}
        onChange={(e) =>
          onPatch({ iban: e.target.value.toUpperCase().replace(/\s+/g, "") })
        }
        error={errors.iban}
      />
    </Card>
  );
};