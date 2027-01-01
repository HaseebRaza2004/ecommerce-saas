"use client";

import { Copy, QrCode, ShieldAlert } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";

export function DeliveryPinVault({ pin = "", qrToken = "" }) {
  const { t } = useLocale();
  const { pushToast } = useToast();

  if (!pin && !qrToken) return null;

  const copyVal = (value, label) => {
    navigator.clipboard?.writeText(String(value));
    pushToast({
      title: t("checkout.copied"),
      description: label,
      tone: "success",
      duration: 2000,
    });
  };

  return (
    <div className="sf-border-beam rounded-3xl border border-accent/40 bg-accent-soft p-5 text-start sm:p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-on-accent">
          <ShieldAlert className="size-5" />
        </span>
        <div className="space-y-1">
          <h2 className="font-heading text-base font-bold text-ink">
            {t("orderSuccess.pinVaultTitle")}
          </h2>
          <p className="text-xs leading-relaxed text-ink-muted">
            {t("orderSuccess.pinVaultWarning")}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {pin ? (
          <div className="flex items-center justify-between rounded-2xl bg-surface p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                {t("orderSuccess.secretPinLabel")}
              </p>
              <p
                dir="ltr"
                className="mt-1 font-mono text-2xl font-bold tracking-[0.26em] text-ink tabular-nums"
              >
                {pin}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyVal(pin, t("orderSuccess.secretPinLabel"))}
              aria-label={t("checkout.copy")}
              className="inline-flex size-9 items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-primary hover:text-on-primary cursor-pointer"
            >
              <Copy className="size-4" />
            </button>
          </div>
        ) : null}

        {qrToken ? (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-surface p-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                <QrCode className="size-3.5 text-accent" />
                <span>{t("orderSuccess.qrTokenLabel")}</span>
              </p>
              <p
                dir="ltr"
                className="mt-1.5 truncate font-mono text-xs font-semibold text-ink"
              >
                {qrToken}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyVal(qrToken, t("orderSuccess.qrTokenLabel"))}
              aria-label={t("checkout.copy")}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-primary hover:text-on-primary cursor-pointer"
            >
              <Copy className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};