"use client";

import { useState } from "react";
import { KeyRound, MapPin, Phone, Truck, User } from "lucide-react";
import { logisticsService } from "@/services/operations.service";
import { validateCourierForm } from "@/lib/operationsValidators";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const PROVIDERS = [
  { value: "IN_HOUSE", label: "In-House Rider Fleet" },
  { value: "TCS", label: "TCS Express" },
  { value: "LEOPARDS", label: "Leopards Courier" },
  { value: "POSTEX", label: "PostEx" },
  { value: "DHL", label: "DHL Express Global" },
  { value: "FEDEX", label: "FedEx International" },
];

function CourierFormBody({ onClose, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    providerCode: "TCS",
    displayName: "",
    accountNumber: "",
    apiKey: "",
    contactName: "",
    phone: "",
    country: "PK",
    city: "",
    postalCode: "",
    streetAddress: "",
    nearestLandmark: "",
    autoTriggerPickup: true,
    isActive: true,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const patch = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validateCourierForm(form);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError("");
    setBusy(true);

    try {
      const apiCredentials = {};
      if (form.accountNumber.trim())
        apiCredentials.accountNumber = form.accountNumber.trim();
      if (form.apiKey.trim()) apiCredentials.apiKey = form.apiKey.trim();

      await logisticsService.createCourier({
        providerCode: form.providerCode,
        displayName: form.displayName.trim(),
        apiCredentials,
        pickupAddress: {
          contactName: form.contactName.trim(),
          phone: form.phone.trim(),
          country: form.country.trim().toUpperCase() || "PK",
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          streetAddress: form.streetAddress.trim(),
          nearestLandmark: form.nearestLandmark.trim(),
        },
        autoTriggerPickup: form.autoTriggerPickup,
        isActive: form.isActive,
      });

      showToast({
        title: t("opsAddCourier"),
        message: "Courier connected & credentials encrypted.",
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
      <Dropdown
        label={t("opsCourierProvider")}
        align="start"
        value={form.providerCode}
        onChange={(v) => setForm((p) => ({ ...p, providerCode: v }))}
        options={PROVIDERS}
      />
      <Input
        label={t("opsCourierName")}
        icon={Truck}
        placeholder="TCS Karachi Overnight"
        value={form.displayName}
        onChange={patch("displayName")}
      />

      {form.providerCode !== "IN_HOUSE" && (
        <div className="space-y-3 rounded-2xl border border-line bg-surface-subtle/35 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            {t("opsEncryptedCreds")}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Account / Cost Center"
              forceLtr
              value={form.accountNumber}
              onChange={patch("accountNumber")}
            />
            <Input
              label="API Secret Key"
              type="password"
              icon={KeyRound}
              forceLtr
              autoComplete="new-password"
              value={form.apiKey}
              onChange={patch("apiKey")}
            />
          </div>
        </div>
      )}

      <div className="space-y-3 border-t border-line pt-3">
        <p className="text-xs font-semibold text-ink">
          {t("opsPickupWarehouse")}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Contact Name"
            icon={User}
            placeholder="Factory Warehouse"
            value={form.contactName}
            onChange={patch("contactName")}
          />
          <Input
            label={t("sfPhone")}
            icon={Phone}
            forceLtr
            placeholder="+923001234567"
            value={form.phone}
            onChange={patch("phone")}
          />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Input
            label="Country"
            forceLtr
            maxLength={2}
            placeholder="PK"
            value={form.country}
            onChange={(e) =>
              setForm((p) => ({ ...p, country: e.target.value.toUpperCase() }))
            }
          />
          <Input
            label="City"
            placeholder="Karachi"
            value={form.city}
            onChange={patch("city")}
          />
          <Input
            label="Postal"
            forceLtr
            placeholder="75700"
            value={form.postalCode}
            onChange={patch("postalCode")}
          />
        </div>
        <Input
          label="Street Address"
          icon={MapPin}
          placeholder="Plot 44, SITE Industrial Area"
          value={form.streetAddress}
          onChange={patch("streetAddress")}
        />
        <Input
          label="Nearest Landmark"
          placeholder="Near HBL Chowrangi"
          value={form.nearestLandmark}
          onChange={patch("nearestLandmark")}
        />
      </div>

      <ToggleSwitch
        label={t("opsAutoPickup")}
        description={t("opsAutoPickupDesc")}
        checked={form.autoTriggerPickup}
        onChange={(v) => setForm((p) => ({ ...p, autoTriggerPickup: v }))}
      />
      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={busy}
        className="rounded-full"
      >
        {t("opsAddCourier")}
      </Button>
    </form>
  );
}

export function CourierFormDrawer({ open, onClose, onSaved }) {
  const { t } = useLocale();
  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={t("opsAddCourier")}
      subtitle={t("opsCourierSub")}
    >
      {open && (
        <CourierFormBody
          key="new-courier"
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </SlideOverDrawer>
  );
};