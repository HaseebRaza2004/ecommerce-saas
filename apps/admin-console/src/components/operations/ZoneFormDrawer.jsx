"use client";

import { useState } from "react";
import { Globe, Layers } from "lucide-react";
import { logisticsService } from "@/services/operations.service";
import {
  parseCsvLower,
  parseCsvUpper,
  validateZoneForm,
} from "@/lib/operationsValidators";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const CALC_TYPES = [
  { value: "flat_rate", label: "Flat Rate (Fixed PKR)" },
  { value: "weight_based", label: "Weight-Based (Base + Extra KG)" },
  { value: "free_shipping", label: "Free Shipping" },
];

function ZoneFormBody({ couriers, onClose, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    zoneName: "",
    courierId: couriers[0]?.id || "",
    countriesText: "PK",
    citiesText: "",
    calculationType: "flat_rate",
    flatRate: "250",
    baseWeightGrams: "1000",
    ratePerExtraKg: "150",
    freeShippingMinOrder: "",
    priority: "1",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const patch = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const courierOptions = couriers.map((c) => ({
    value: c.id,
    label: `${c.displayName} (${c.providerCode})`,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validateZoneForm(form);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError("");
    setBusy(true);

    try {
      await logisticsService.createZone({
        zoneName: form.zoneName.trim(),
        courierId: form.courierId,
        countries: parseCsvUpper(form.countriesText),
        cities: parseCsvLower(form.citiesText),
        calculationType: form.calculationType,
        flatRate:
          form.calculationType === "free_shipping"
            ? 0
            : Number(form.flatRate || 0),
        baseWeightGrams: Number(form.baseWeightGrams || 1000),
        ratePerExtraKg: Number(form.ratePerExtraKg || 0),
        ...(form.freeShippingMinOrder
          ? { freeShippingMinOrder: Number(form.freeShippingMinOrder) }
          : {}),
        priority: Math.max(1, Number(form.priority || 1)),
      });
      showToast({
        title: t("opsAddZone"),
        message: "Regional shipping zone saved.",
        tone: "success",
      });
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 text-start"
      autoComplete="off"
      noValidate
    >
      {error && <Alert tone="error" message={error} />}
      {couriers.length === 0 && (
        <Alert tone="warning" message={t("opsNeedCourierFirst")} />
      )}

      <Input
        label={t("opsZoneName")}
        icon={Layers}
        placeholder="Karachi Same-Day / Europe Express"
        value={form.zoneName}
        onChange={patch("zoneName")}
      />
      <Dropdown
        label={t("opsCouriersTab")}
        align="start"
        value={form.courierId}
        onChange={(v) => setForm((p) => ({ ...p, courierId: v }))}
        options={courierOptions}
        placeholder="Select courier..."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label="Countries (ISO or *)"
          icon={Globe}
          forceLtr
          placeholder="PK or DE, FR, GB or *"
          value={form.countriesText}
          onChange={patch("countriesText")}
        />
        <Input
          label="Cities (Optional CSV)"
          placeholder="karachi, lahore"
          value={form.citiesText}
          onChange={patch("citiesText")}
        />
      </div>

      <Dropdown
        label="Rate Calculation"
        align="start"
        value={form.calculationType}
        onChange={(v) => setForm((p) => ({ ...p, calculationType: v }))}
        options={CALC_TYPES}
      />

      {form.calculationType !== "free_shipping" && (
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Flat / Base Rate (PKR)"
            type="number"
            forceLtr
            min="0"
            value={form.flatRate}
            onChange={patch("flatRate")}
          />
          <Input
            label="Free Over (PKR, Opt)"
            type="number"
            forceLtr
            min="0"
            placeholder="5000"
            value={form.freeShippingMinOrder}
            onChange={patch("freeShippingMinOrder")}
          />
        </div>
      )}

      {form.calculationType === "weight_based" && (
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Base Weight (g)"
            type="number"
            forceLtr
            min="1"
            value={form.baseWeightGrams}
            onChange={patch("baseWeightGrams")}
          />
          <Input
            label="Extra per KG (PKR)"
            type="number"
            forceLtr
            min="0"
            value={form.ratePerExtraKg}
            onChange={patch("ratePerExtraKg")}
          />
        </div>
      )}

      <Input
        label="Rule Priority (1 = Highest)"
        type="number"
        forceLtr
        min="1"
        value={form.priority}
        onChange={patch("priority")}
      />

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={busy}
        disabled={couriers.length === 0}
        className="rounded-full"
      >
        {t("opsAddZone")}
      </Button>
    </form>
  );
}

export function ZoneFormDrawer({ open, couriers, onClose, onSaved }) {
  const { t } = useLocale();
  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={t("opsAddZone")}
      subtitle={t("opsZoneSub")}
    >
      {open && (
        <ZoneFormBody
          key="new-zone"
          couriers={couriers}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </SlideOverDrawer>
  );
};