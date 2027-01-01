"use client";

import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { StoreLogo } from "@/components/navigation/shared/StoreLogo";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";

export function LockdownCheckoutHeader() {
  const { t } = useLocale();
  const { displayCurrency } = useCurrency();

  return (
    <header className="sf-no-print sticky top-0 z-40 border-b border-border-subtle bg-surface-glass backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/shop"
            aria-label={t("checkout.returnToStore")}
            className="inline-flex size-9 items-center justify-center rounded-full bg-surface-muted text-ink transition-colors hover:bg-primary hover:text-on-primary"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
          </Link>
          <StoreLogo compact />
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1.5 text-[11px] font-semibold text-primary sm:inline-flex">
            <Lock className="size-3.5" />
            <span>{t("checkout.secureBadge")}</span>
          </span>
          <span className="rounded-full bg-surface-muted px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink tabular-nums">
            {displayCurrency}
          </span>
        </div>
      </div>
    </header>
  );
};