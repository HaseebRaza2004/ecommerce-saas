"use client";

import { ArrowRight, Lock, Truck } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { ContactDeliveryFields } from "../shared/ContactDeliveryFields";
import { PaymentMethodSelector } from "../shared/PaymentMethodSelector";
import { CheckoutSummaryCard } from "../shared/CheckoutSummaryCard";

export function SplitViewCheckout({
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
  onSubmit,
}) {
  const { t } = useLocale();
  const { formatPrice } = useCurrency();
  const isCod = form.paymentCategory === "cod";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12"
    >
      <div className="space-y-6 lg:col-span-7 xl:col-span-8">
        {/* Stage 1 Bento Card */}
        <section className="sf-surface space-y-5 rounded-3xl border border-border-subtle p-5 sm:p-7">
          <h1 className="sf-heading-3 font-semibold text-ink">
            {t("checkout.stepContact")}
          </h1>
          <ContactDeliveryFields
            form={form}
            errors={errors}
            requiresPhysical={requiresPhysical}
            onChange={onChange}
          />
        </section>

        {/* Stage 2 Live Shipping Method Strip */}
        {requiresPhysical ? (
          <section className="sf-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle p-5 sm:p-6">
            <div className="flex items-center gap-3 text-start">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  {t("checkout.stepShipping")}
                </p>
                <p className="text-sm font-semibold text-ink">
                  {pricing.shippingData?.courier_name ||
                    t("checkout.shippingAutoSelected")}
                  {pricing.shippingData?.zone_name
                    ? ` · ${pricing.shippingData.zone_name}`
                    : ""}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-bold text-ink tabular-nums">
              {pricing.isFreeShipping
                ? t("common.free")
                : formatPrice(pricing.shippingTotal)}
            </span>
          </section>
        ) : null}

        {/* Stage 3 Geofenced 4-Option Payment Card */}
        <section className="sf-surface space-y-5 rounded-3xl border border-border-subtle p-5 sm:p-7">
          <h2 className="sf-heading-3 font-semibold text-ink">
            {t("checkout.stepPayment")}
          </h2>
          <PaymentMethodSelector
            form={form}
            errors={errors}
            options={paymentOptions}
            loading={loadingPayments}
            onChange={onChange}
          />

          {submitError ? <Alert tone="accent">{submitError}</Alert> : null}

          <Button
            type="submit"
            size="lg"
            loading={submitting}
            className="sf-sheen-btn w-full uppercase tracking-[0.16em]"
          >
            <Lock className="size-4" />
            <span>
              {submitting
                ? t("checkout.placingOrder")
                : isCod
                  ? t("checkout.placeOrderCod")
                  : t("checkout.placeOrderPrepaid")}
            </span>
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
        <CheckoutSummaryCard items={items} pricing={pricing} />
      </div>
    </form>
  );
};