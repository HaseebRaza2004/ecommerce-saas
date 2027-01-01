"use client";

import { Input, Select, Textarea } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";

const COUNTRY_OPTIONS = [
  { value: "PK", label: "Pakistan (PK)" },
  { value: "AE", label: "United Arab Emirates (AE)" },
  { value: "SA", label: "Saudi Arabia (SA)" },
  { value: "GB", label: "United Kingdom (GB)" },
  { value: "US", label: "United States (US)" },
];

export function ContactDeliveryFields({
  form,
  errors = {},
  requiresPhysical = true,
  onChange,
}) {
  const { t } = useLocale();
  const errText = (key) => (errors[key] ? t(errors[key]) : "");

  return (
    <div className="space-y-4 text-start">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("checkout.fullName")}
          placeholder="Ali Raza"
          value={form.customerName}
          onChange={(e) => onChange("customerName", e.target.value)}
          error={errText("customerName")}
        />
        <Input
          label={t("checkout.email")}
          type="email"
          forceLtr
          placeholder="ali@example.com"
          value={form.customerEmail}
          onChange={(e) => onChange("customerEmail", e.target.value)}
          error={errText("customerEmail")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("checkout.phone")}
          forceLtr
          placeholder="+923119876543"
          value={form.customerPhone}
          onChange={(e) => onChange("customerPhone", e.target.value)}
          error={errText("customerPhone")}
        />
        <Input
          label={t("checkout.altPhone")}
          forceLtr
          placeholder="+923219876543"
          value={form.customerAltPhone}
          onChange={(e) => onChange("customerAltPhone", e.target.value)}
          error={errText("customerAltPhone")}
        />
      </div>

      {requiresPhysical ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label={t("checkout.country")}
              options={COUNTRY_OPTIONS}
              value={form.country}
              onChange={(val) => onChange("country", val)}
            />
            <Input
              label={t("checkout.city")}
              placeholder="Karachi"
              value={form.city}
              onChange={(e) => onChange("city", e.target.value)}
              error={errText("city")}
            />
            <Input
              label={t("checkout.postalCode")}
              forceLtr
              placeholder="75300"
              value={form.postalCode}
              onChange={(e) => onChange("postalCode", e.target.value)}
            />
          </div>

          <Input
            label={t("checkout.streetAddress")}
            placeholder="House 12, Block 6, Gulshan-e-Iqbal"
            value={form.streetAddress}
            onChange={(e) => onChange("streetAddress", e.target.value)}
            error={errText("streetAddress")}
          />

          <Input
            label={t("checkout.nearestLandmark")}
            placeholder="Near Disco Bakery"
            value={form.nearestLandmark}
            onChange={(e) => onChange("nearestLandmark", e.target.value)}
          />
        </>
      ) : (
        <p className="rounded-2xl bg-primary-soft px-4 py-3 text-xs font-medium text-primary">
          {t("checkout.digitalOnlyNote")}
        </p>
      )}

      <Textarea
        label={t("checkout.notes")}
        rows={2}
        placeholder="Call before delivery..."
        value={form.notes}
        onChange={(e) => onChange("notes", e.target.value)}
      />
    </div>
  );
};