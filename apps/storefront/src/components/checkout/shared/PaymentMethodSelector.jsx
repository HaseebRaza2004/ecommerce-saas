"use client";

import Image from "next/image";
import {
  AlertTriangle,
  Banknote,
  Copy,
  CreditCard,
  QrCode,
  Smartphone,
} from "lucide-react";
import { Alert, Input, Skeleton } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { useToast } from "@/context/ToastContext";

export function PaymentMethodSelector({
  form,
  errors = {},
  options = null,
  loading = false,
  onChange,
}) {
  const { t } = useLocale();
  const { store } = useStore();
  const { pushToast } = useToast();

  const copyField = (value, label) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
    pushToast({
      title: t("checkout.copied"),
      description: label,
      tone: "info",
      duration: 1800,
    });
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-18 w-full rounded-2xl" />
        <Skeleton className="h-18 w-full rounded-2xl" />
      </div>
    );
  }

  const isPk = String(form.country || "PK").toUpperCase() === "PK";
  const bankOpt = options?.instant_bank_qr;
  const cardOpt = options?.card_gateway;
  const walletOpt = options?.mobile_wallet;
  const codOpt = options?.cod;

  const methods = [
    {
      id: "instant_bank_qr",
      methodCode: "Raast_QR",
      enabled: bankOpt ? Boolean(bankOpt.enabled) : true,
      icon: QrCode,
      title: t("checkout.payRaastTitle"),
      sub: t("checkout.payRaastSub"),
    },
    {
      id: "card_gateway",
      methodCode: cardOpt?.provider || "Card_Gateway",
      enabled: Boolean(cardOpt?.enabled),
      icon: CreditCard,
      title: t("checkout.payCardTitle"),
      sub: cardOpt?.provider
        ? `${t("checkout.payCardSub")} · ${cardOpt.provider.toUpperCase()}`
        : t("checkout.payCardSub"),
    },
    {
      id: "mobile_wallet",
      methodCode: walletOpt?.wallets?.[0] || "Mobile_Wallet",
      enabled: Boolean(walletOpt?.enabled),
      icon: Smartphone,
      title: t("checkout.payWalletTitle"),
      sub:
        Array.isArray(walletOpt?.wallets) && walletOpt.wallets.length
          ? walletOpt.wallets.join(" / ").toUpperCase()
          : t("checkout.payWalletSub"),
    },
    {
      id: "cod",
      methodCode: "COD",
      enabled: isPk && (codOpt ? Boolean(codOpt.enabled) : true),
      icon: Banknote,
      title: t("checkout.payCodTitle"),
      sub: t("checkout.payCodSub"),
    },
  ].filter((m) => m.enabled);

  const bankDetails = bankOpt?.details || bankOpt?.bankQrDetails || {};
  const showAdvanceCodFee = Boolean(
    codOpt?.requireAdvanceDeliveryFeeForCod || store.geo.advanceCodFee,
  );

  return (
    <div className="space-y-4 text-start">
      {!isPk ? <Alert tone="info">{t("checkout.codIntlHidden")}</Alert> : null}

      <div
        role="radiogroup"
        aria-label={t("checkout.paymentTitle")}
        className="space-y-2.5"
      >
        {methods.map((method) => {
          const Icon = method.icon;
          const active = form.paymentCategory === method.id;
          return (
            <div
              key={method.id}
              className={`rounded-2xl border transition-colors ${
                active
                  ? "border-primary bg-primary-soft/60"
                  : "border-border-subtle bg-surface-muted hover:border-border-strong"
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  onChange("paymentCategory", method.id);
                  onChange("paymentMethod", method.methodCode);
                }}
                className="flex w-full items-center gap-3.5 p-4 text-start cursor-pointer"
              >
                <span
                  className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? "bg-primary text-on-primary"
                      : "bg-surface text-ink"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">
                    {method.title}
                  </p>
                  <p className="text-xs text-ink-muted">{method.sub}</p>
                </div>
                <span
                  className={`size-4 shrink-0 rounded-full border-2 ${
                    active
                      ? "border-primary bg-primary"
                      : "border-border-strong"
                  }`}
                />
              </button>

              {/* Expanded Instant Bank / Raast QR Vault */}
              {active && method.id === "instant_bank_qr" ? (
                <div className="space-y-4 border-t border-border-subtle px-4 pt-4 pb-5">
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <dl className="space-y-2 text-xs">
                      {bankDetails.bankName ? (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-ink-muted">
                            {t("checkout.bankName")}
                          </dt>
                          <dd className="font-semibold text-ink">
                            {bankDetails.bankName}
                          </dd>
                        </div>
                      ) : null}
                      {bankDetails.accountTitle ? (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-ink-muted">
                            {t("checkout.accountTitle")}
                          </dt>
                          <dd className="font-semibold text-ink">
                            {bankDetails.accountTitle}
                          </dd>
                        </div>
                      ) : null}
                      {bankDetails.iban ? (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-ink-muted">
                            {t("checkout.iban")}
                          </dt>
                          <dd
                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink"
                            dir="ltr"
                          >
                            <span>{bankDetails.iban}</span>
                            <button
                              type="button"
                              onClick={() =>
                                copyField(bankDetails.iban, t("checkout.iban"))
                              }
                              aria-label={t("checkout.copy")}
                              className="p-1 text-accent hover:opacity-75 cursor-pointer"
                            >
                              <Copy className="size-3.5" />
                            </button>
                          </dd>
                        </div>
                      ) : null}
                      {bankDetails.raastIdOrPhone ? (
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-ink-muted">
                            {t("checkout.raastId")}
                          </dt>
                          <dd
                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink"
                            dir="ltr"
                          >
                            <span>{bankDetails.raastIdOrPhone}</span>
                            <button
                              type="button"
                              onClick={() =>
                                copyField(
                                  bankDetails.raastIdOrPhone,
                                  t("checkout.raastId"),
                                )
                              }
                              aria-label={t("checkout.copy")}
                              className="p-1 text-accent hover:opacity-75 cursor-pointer"
                            >
                              <Copy className="size-3.5" />
                            </button>
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    {bankDetails.qrImageUrl &&
                    bankDetails.qrImageUrl.startsWith("http") &&
                    !/\.svg(?:\?|$)/i.test(bankDetails.qrImageUrl) ? (
                      <div className="relative mx-auto size-28 overflow-hidden rounded-2xl bg-surface p-1.5 sm:mx-0">
                        <Image
                          src={bankDetails.qrImageUrl}
                          alt="Raast QR Code"
                          fill
                          sizes="112px"
                          className="object-contain"
                        />
                      </div>
                    ) : null}
                  </div>

                  <Input
                    label={t("checkout.tidLabel")}
                    hint={t("checkout.tidHint")}
                    placeholder={t("checkout.tidPlaceholder")}
                    forceLtr
                    value={form.bankTransactionId}
                    onChange={(e) =>
                      onChange(
                        "bankTransactionId",
                        e.target.value.toUpperCase(),
                      )
                    }
                    error={
                      errors.bankTransactionId
                        ? t(errors.bankTransactionId)
                        : ""
                    }
                  />
                </div>
              ) : null}

              {/* Smart Hybrid COD Advance Delivery Fee Disclosure */}
              {active && method.id === "cod" && showAdvanceCodFee ? (
                <div className="border-t border-border-subtle px-4 py-3.5">
                  <div className="flex items-start gap-2.5 rounded-xl bg-accent-soft p-3 text-xs text-ink">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" />
                    <p className="leading-relaxed">
                      {t("checkout.codAdvanceWarning")}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {errors.paymentCategory ? (
        <p role="alert" className="text-xs font-medium text-accent">
          {t(errors.paymentCategory)}
        </p>
      ) : null}
    </div>
  );
};