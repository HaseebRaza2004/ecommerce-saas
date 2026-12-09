"use client";

import { Calendar, CreditCard } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { formatCnicInput } from "@/lib/kycValidators";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";

export function KycIdentityStep({ form, errors, onPatch }) {
  const { t } = useLocale();

  return (
    <Card className="space-y-4 text-start">
      <div>
        <h2 className="text-sm font-semibold text-ink">{t("kycStep1Title")}</h2>
        <p className="mt-0.5 text-xs text-muted">{t("kycStep1Sub")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={t("kycCnicLabel")}
          icon={CreditCard}
          forceLtr
          maxLength={15}
          placeholder="42101-1234567-1"
          value={form.cnicNumber}
          onChange={(e) =>
            onPatch({ cnicNumber: formatCnicInput(e.target.value) })
          }
          error={errors.cnicNumber}
        />
        <Input
          label={t("kycExpiryLabel")}
          type="date"
          icon={Calendar}
          forceLtr
          value={form.cnicExpiryDate}
          onChange={(e) => onPatch({ cnicExpiryDate: e.target.value })}
          error={errors.cnicExpiryDate}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <R2ImageUploader
            label={t("kycFrontLabel")}
            value={form.cnicFrontObjectKey}
            onChange={(key) => onPatch({ cnicFrontObjectKey: key })}
            folder="kyc"
            bucketType="private"
            returnField="objectKey"
          />
          {errors.cnicFrontObjectKey && (
            <p role="alert" className="text-xs font-medium text-danger">
              {errors.cnicFrontObjectKey}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <R2ImageUploader
            label={t("kycBackLabel")}
            value={form.cnicBackObjectKey}
            onChange={(key) => onPatch({ cnicBackObjectKey: key })}
            folder="kyc"
            bucketType="private"
            returnField="objectKey"
          />
          {errors.cnicBackObjectKey && (
            <p role="alert" className="text-xs font-medium text-danger">
              {errors.cnicBackObjectKey}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};