"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Lock, Truck } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { validateContactAndAddress } from "@/lib/checkoutValidators";
import { ContactDeliveryFields } from "../shared/ContactDeliveryFields";
import { PaymentMethodSelector } from "../shared/PaymentMethodSelector";
import { CheckoutSummaryCard } from "../shared/CheckoutSummaryCard";

export function TabbedCardCheckout({
  items,
  form,
  errors,
  requiresPhysical,
  pricing,
  paymentOptions,
  loadingPayments,
  submitting,
  submitError,
  onChange,
  onSetErrors,
  onSubmit,
}) {
  const { t } = useLocale();
  const { formatPrice } = useCurrency();
  const [tab, setTab] = useState(1);

  const tabs = [
    { id: 1, label: t("checkout.stepContact") },
    { id: 2, label: t("checkout.stepShipping") },
    { id: 3, label: t("checkout.stepPayment") },
  ];

  const handleNext = () => {
    if (tab === 1) {
      const errs = validateContactAndAddress(form, { requiresPhysical });
      if (Object.keys(errs).length > 0) {
        onSetErrors(errs);
        return;
      }
      onSetErrors({});
      setTab(2);
      return;
    }
    if (tab === 2) setTab(3);
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6"
    >
      <div className="sf-surface sf-border-beam overflow-hidden rounded-4xl border border-border-strong">
        {/* 3 Horizontal App Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-border-subtle bg-surface-muted p-2">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id < tab) setTab(item.id);
                }}
                className={`rounded-full px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer sm:text-xs ${
                  active
                    ? "bg-primary text-on-primary"
                    : item.id < tab
                      ? "bg-surface text-ink"
                      : "text-ink-muted"
                }`}
              >
                <span className="line-clamp-1">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Viewport */}
        <div className="p-6 sm:p-8">
          {tab === 1 ? (
            <ContactDeliveryFields
              form={form}
              errors={errors}
              requiresPhysical={requiresPhysical}
              onChange={onChange}
            />
          ) : null}

          {tab === 2 ? (
            <div className="space-y-5">
              <div className="sf-surface-muted flex items-center justify-between rounded-2xl p-4 text-start">
                <div className="flex items-center gap-3">
                  <Truck className="size-5 text-accent" />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {pricing.shippingData?.courier_name ||
                        t("checkout.shippingAutoSelected")}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {form.streetAddress}, {form.city}
                    </p>
                  </div>
                </div>
                <span className="font-heading text-base font-bold text-ink tabular-nums">
                  {pricing.isFreeShipping
                    ? t("common.free")
                    : formatPrice(pricing.shippingTotal)}
                </span>
              </div>
              <CheckoutSummaryCard items={items} pricing={pricing} />
            </div>
          ) : null}

          {tab === 3 ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-2xl bg-surface-muted px-4 py-3 text-sm font-semibold text-ink tabular-nums">
                <span>{t("cart.total")}</span>
                <span className="font-heading text-lg font-bold">
                  {formatPrice(pricing.finalTotal)}
                </span>
              </div>
              <PaymentMethodSelector
                form={form}
                errors={errors}
                options={paymentOptions}
                loading={loadingPayments}
                onChange={onChange}
              />
              {submitError ? <Alert tone="accent">{submitError}</Alert> : null}
            </div>
          ) : null}

          {/* Tab Footer Navigation */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border-subtle pt-5">
            {tab > 1 ? (
              <Button variant="outline" onClick={() => setTab((v) => v - 1)}>
                <ArrowLeft className="size-4 rtl:rotate-180" />
                <span>{t("common.back")}</span>
              </Button>
            ) : (
              <span className="text-xs font-semibold text-ink tabular-nums">
                {formatPrice(pricing.finalTotal)}
              </span>
            )}

            {tab < 3 ? (
              <Button onClick={handleNext}>
                <span>{t("checkout.continueStep")}</span>
                <ArrowRight className="size-4 rtl:rotate-180" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="lg"
                loading={submitting}
                className="sf-sheen-btn uppercase tracking-[0.14em]"
              >
                <Lock className="size-4" />
                <span>
                  {submitting
                    ? t("checkout.placingOrder")
                    : form.paymentCategory === "cod"
                      ? t("checkout.placeOrderCod")
                      : t("checkout.placeOrderPrepaid")}
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};