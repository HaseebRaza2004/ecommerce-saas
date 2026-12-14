"use client";

import { useState } from "react";
import { Percent, Tag } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function PromotionFormDrawer({ open, onClose, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    type: "promo_code",
    code: "",
    discountType: "percentage",
    discountValue: "",
    usageLimit: "",
    canStack: false,
    expiresAt: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const val = Number(form.discountValue);
    if (form.type === "promo_code" && form.code.trim().length < 3) {
      setError("Promo code must be at least 3 characters.");
      return;
    }
    if (!val || val <= 0 || (form.discountType === "percentage" && val > 100)) {
      setError("Enter a valid discount value (1–100 for percentage).");
      return;
    }

    setBusy(true);
    try {
      await catalogService.createPromotion({
        type: form.type,
        ...(form.type === "promo_code"
          ? { code: form.code.trim().toUpperCase() }
          : {}),
        discountType: form.discountType,
        discountValue: val,
        targetIds: [],
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        canStack: form.canStack,
        ...(form.expiresAt
          ? { expiresAt: new Date(form.expiresAt).toISOString() }
          : {}),
      });
      setForm({
        type: "promo_code",
        code: "",
        discountType: "percentage",
        discountValue: "",
        usageLimit: "",
        canStack: false,
        expiresAt: "",
      });
      showToast({
        title: t("promoAddBtn"),
        message: "Promotion activated.",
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
    <SlideOverDrawer
      open={open}
      onClose={() => !busy && onClose?.()}
      title={t("promoAddBtn")}
      subtitle={t("promoDrawerSub")}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4 text-start"
        autoComplete="off"
        noValidate
      >
        {error && <Alert tone="error" message={error} />}
        <Dropdown
          label={t("promoTypeLabel")}
          align="start"
          value={form.type}
          onChange={(v) => setForm((p) => ({ ...p, type: v }))}
          options={[
            { value: "promo_code", label: "Promo Code" },
            { value: "store_wide_sale", label: "Store-Wide Sale" },
            { value: "selected_products", label: "Selected Products Sale" },
          ]}
        />
        {form.type === "promo_code" && (
          <Input
            label={t("promoCodeLabel")}
            icon={Tag}
            forceLtr
            placeholder="SUMMER20"
            value={form.code}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                code: e.target.value.toUpperCase().replace(/\s+/g, ""),
              }))
            }
          />
        )}
        <div className="grid grid-cols-2 gap-3">
          <Dropdown
            label={t("promoDiscType")}
            align="start"
            value={form.discountType}
            onChange={(v) => setForm((p) => ({ ...p, discountType: v }))}
            options={[
              { value: "percentage", label: "Percentage (%)" },
              { value: "fixed_amount", label: "Fixed Amount (PKR)" },
            ]}
          />
          <Input
            label={t("promoDiscValue")}
            icon={Percent}
            type="number"
            forceLtr
            min="1"
            value={form.discountValue}
            onChange={(e) =>
              setForm((p) => ({ ...p, discountValue: e.target.value }))
            }
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t("promoUsageLimit")}
            type="number"
            forceLtr
            min="1"
            placeholder="Unlimited"
            value={form.usageLimit}
            onChange={(e) =>
              setForm((p) => ({ ...p, usageLimit: e.target.value }))
            }
          />
          <Input
            label={t("promoExpires")}
            type="datetime-local"
            forceLtr
            value={form.expiresAt}
            onChange={(e) =>
              setForm((p) => ({ ...p, expiresAt: e.target.value }))
            }
          />
        </div>
        <ToggleSwitch
          label={t("promoCanStack")}
          description={t("promoCanStackDesc")}
          checked={form.canStack}
          onChange={(v) => setForm((p) => ({ ...p, canStack: v }))}
        />
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={busy}
          className="rounded-full"
        >
          {t("promoAddBtn")}
        </Button>
      </form>
    </SlideOverDrawer>
  );
};