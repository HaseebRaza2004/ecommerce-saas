"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Lock, Truck } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { validateContactAndAddress } from "@/lib/checkoutValidators";
import { ContactDeliveryFields } from "../shared/ContactDeliveryFields";
import { PaymentMethodSelector } from "../shared/PaymentMethodSelector";
import { CheckoutSummaryCard } from "../shared/CheckoutSummaryCard";

export function ProgressiveAccordionCheckout({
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
  const [step, setStep] = useState(1);

  const advanceFromStep1 = () => {
    const errs = validateContactAndAddress(form, { requiresPhysical });
    if (Object.keys(errs).length > 0) {
      onSetErrors(errs);
      return;
    }
    onSetErrors({});
    setStep(requiresPhysical ? 2 : 3);
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-7">
        {/* Accordion Stage 1 */}
        <section className="sf-surface overflow-hidden rounded-3xl border border-border-subtle">
          <div className="flex items-center justify-between gap-3 px-6 py-4">
            <div className="flex items-center gap-2.5 text-start">
              {step > 1 ? (
                <CheckCircle2 className="size-4 text-accent" />
              ) : null}
              <h1 className="font-heading text-sm font-semibold text-ink sm:text-base">
                {t("checkout.stepContact")}
              </h1>
            </div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-accent hover:underline cursor-pointer"
              >
                {t("checkout.editStep")}
              </button>
            ) : null}
          </div>

          {step === 1 ? (
            <div className="space-y-5 border-t border-border-subtle p-6">
              <ContactDeliveryFields
                form={form}
                errors={errors}
                requiresPhysical={requiresPhysical}
                onChange={onChange}
              />
              <Button onClick={advanceFromStep1} className="w-full sm:w-auto">
                <span>{t("checkout.continueStep")}</span>
                <ArrowRight className="size-4 rtl:rotate-180" />
              </Button>
            </div>
          ) : (
            <p className="border-t border-border-subtle px-6 py-3 text-start text-xs text-ink-muted">
              {form.customerName} · {form.customerPhone} · {form.city},{" "}
              {form.country}
            </p>
          )}
        </section>

        {/* Accordion Stage 2 */}
        {requiresPhysical ? (
          <section className="sf-surface overflow-hidden rounded-3xl border border-border-subtle">
            <div className="flex items-center justify-between gap-3 px-6 py-4">
              <div className="flex items-center gap-2.5">
                {step > 2 ? (
                  <CheckCircle2 className="size-4 text-accent" />
                ) : null}
                <h2 className="font-heading text-sm font-semibold text-ink sm:text-base">
                  {t("checkout.stepShipping")}
                </h2>
              </div>
              {step > 2 ? (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  {t("checkout.editStep")}
                </button>
              ) : null}
            </div>

            {step === 2 ? (
              <div className="space-y-4 border-t border-border-subtle p-6 text-start">
                <div className="sf-surface-muted flex items-center justify-between rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <Truck className="size-5 text-accent" />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {pricing.shippingData?.courier_name ||
                          t("checkout.shippingAutoSelected")}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {form.city}, {form.country}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-ink tabular-nums">
                    {pricing.isFreeShipping
                      ? t("common.free")
                      : formatPrice(pricing.shippingTotal)}
                  </span>
                </div>
                <Button onClick={() => setStep(3)}>
                  <span>{t("checkout.continueStep")}</span>
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </Button>
              </div>
            ) : step > 2 ? (
              <p className="border-t border-border-subtle px-6 py-3 text-start text-xs text-ink-muted tabular-nums">
                {pricing.shippingData?.courier_name ||
                  t("checkout.shippingAutoSelected")}{" "}
                ·{" "}
                {pricing.isFreeShipping
                  ? t("common.free")
                  : formatPrice(pricing.shippingTotal)}
              </p>
            ) : null}
          </section>
        ) : null}

        {/* Accordion Stage 3 */}
        <section className="sf-surface overflow-hidden rounded-3xl border border-border-subtle">
          <div className="px-6 py-4 text-start">
            <h2 className="font-heading text-sm font-semibold text-ink sm:text-base">
              {t("checkout.stepPayment")}
            </h2>
          </div>

          {step === 3 ? (
            <div className="space-y-5 border-t border-border-subtle p-6">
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
                    : form.paymentCategory === "cod"
                      ? t("checkout.placeOrderCod")
                      : t("checkout.placeOrderPrepaid")}
                </span>
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <CheckoutSummaryCard items={items} pricing={pricing} />
      </div>
    </form>
  );
};