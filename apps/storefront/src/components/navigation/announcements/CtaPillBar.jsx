"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function CtaPillBar({ text, ctaLabel, ctaHref = "/shop", onDismiss }) {
  const { t } = useLocale();

  return (
    <div className="relative border-b border-border-subtle bg-accent text-on-accent">
      <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-3 px-3 py-1.5 sm:px-6">
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-surface md:inline-flex">
          <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
          {t("nav.live")}
        </span>

        <p className="min-w-0 flex-1 truncate text-center text-xs font-medium tracking-tight sm:text-[13px]">
          {text}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={ctaHref}
            className="sf-sheen-btn inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-surface transition-transform active:scale-[0.97]"
          >
            <span>{ctaLabel || t("nav.shopNow")}</span>
            <ArrowRight className="size-3 rtl:rotate-180" />
          </Link>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t("common.close")}
            className="p-1 text-on-accent/80 hover:text-on-accent cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};