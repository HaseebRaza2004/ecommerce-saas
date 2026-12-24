"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function MinimalGlassBar({ text, ctaHref = "/shop", onDismiss }) {
  const { t } = useLocale();

  return (
    <div className="border-b border-border-subtle bg-surface-muted text-ink">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <span className="hidden w-5 sm:block" aria-hidden="true" />
        <Link
          href={ctaHref}
          className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-opacity hover:opacity-75"
        >
          <span className="truncate">{text}</span>
          <ArrowUpRight className="size-3.5 shrink-0 text-accent rtl:-scale-x-100" />
        </Link>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("common.close")}
          className="p-1 text-ink-muted hover:text-ink cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
};