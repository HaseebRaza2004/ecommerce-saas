"use client";

import { useState } from "react";
import { MapPin, Tag, X } from "lucide-react";
import { Button, Select } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { useCartStore } from "@/store/useCartStore";

const COUNTRIES = [
  { value: "PK", label: "Pakistan (PK)" },
  { value: "AE", label: "UAE (AE)" },
  { value: "SA", label: "Saudi Arabia (SA)" },
  { value: "GB", label: "United Kingdom (GB)" },
  { value: "US", label: "United States (US)" },
];

export function CartPromoShippingBox({
  pricing,
  showShippingEstimator = true,
}) {
  const { t } = useLocale();
  const { pushToast } = useToast();
  const promoCode = useCartStore((s) => s.promoCode);
  const setPromoCode = useCartStore((s) => s.setPromoCode);
  const destination = useCartStore((s) => s.shippingDestination);
  const setShippingDestination = useCartStore((s) => s.setShippingDestination);

  const [promoDraft, setPromoDraft] = useState(promoCode);
  const [cityDraft, setCityDraft] = useState(destination.city);

  const applyPromo = () => {
    const cleaned = promoDraft.trim().toUpperCase();
    if (!cleaned) return;
    setPromoCode(cleaned);
    pushToast({
      title: t("cart.promoApply"),
      description: cleaned,
      tone: "info",
      duration: 2000,
    });
  };

  const updateShipping = () => {
    setShippingDestination({
      country: destination.country,
      city: cityDraft.trim() || "Karachi",
    });
  };

  const handlePromoKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyPromo();
    }
  };

  const handleCityKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      updateShipping();
    }
  };

  return (
    <div className="space-y-3">
      {/* Bento Cell A: Promo Code Evaluator (Form-safe inside Checkout) */}
      <div className="sf-surface-muted rounded-2xl p-3.5 text-start">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute inset-s-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              dir="ltr"
              value={promoDraft}
              onChange={(e) => setPromoDraft(e.target.value.toUpperCase())}
              onKeyDown={handlePromoKeyDown}
              placeholder={t("cart.promoPlaceholder")}
              className="h-9 w-full rounded-full bg-surface ps-8 pe-3 text-xs font-medium uppercase tracking-wider text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <Button
            type="button"
            size="sm"
            variant="primary"
            onClick={applyPromo}
            className="h-9 px-4"
          >
            {t("cart.promoApply")}
          </Button>
        </div>

        {pricing.appliedPromo ? (
          <div className="mt-2.5 flex items-center justify-between rounded-full bg-primary-soft px-3 py-1 text-[11px] font-semibold text-primary">
            <span>
              {t("cart.promoApplied")}: {pricing.appliedPromo.code}
            </span>
            <button
              type="button"
              onClick={() => {
                setPromoCode("");
                setPromoDraft("");
              }}
              aria-label={t("cart.promoRemove")}
              className="p-0.5 hover:opacity-75 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {pricing.promoError ? (
          <p
            role="alert"
            className="mt-2 ps-2 text-[11px] font-medium text-accent"
          >
            {pricing.promoError}
          </p>
        ) : null}
      </div>

      {/* Bento Cell B: Live Shipping Estimator (Shown in Cart Drawer/Modal) */}
      {showShippingEstimator ? (
        <div className="sf-surface-muted rounded-2xl p-3.5 text-start">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              <MapPin className="size-3.5 text-accent" />
              {t("cart.shippingEstimator")}
            </span>
            {pricing.shippingData?.courier_name ? (
              <span className="text-[11px] font-medium text-ink">
                {t("cart.courierPrefix")} {pricing.shippingData.courier_name}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Select
              options={COUNTRIES}
              value={destination.country}
              onChange={(val) =>
                setShippingDestination({ country: val, city: cityDraft })
              }
            />
            <input
              type="text"
              value={cityDraft}
              onChange={(e) => setCityDraft(e.target.value)}
              onKeyDown={handleCityKeyDown}
              placeholder={t("cart.cityPlaceholder")}
              className="h-11 w-full rounded-ui border border-border-subtle bg-surface px-3 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={updateShipping}
              className="h-11 px-3.5"
            >
              {t("cart.estimateCta")}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};