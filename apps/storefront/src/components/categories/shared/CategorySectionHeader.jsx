"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function CategorySectionHeader({ totalCount = 0, showLink = true }) {
  const { t } = useLocale();

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="space-y-1.5 text-start">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
          {t("categories.eyebrow")}
        </p>
        <h2 className="sf-heading-2 font-semibold text-ink">
          {t("categories.title")}
        </h2>
      </div>

      {showLink ? (
        <Link
          href="/shop"
          className="group inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-primary hover:text-on-primary"
        >
          <span>{t("categories.allItems")}</span>
          {totalCount > 0 ? (
            <span className="opacity-65 tabular-nums">({totalCount})</span>
          ) : null}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
        </Link>
      ) : null}
    </div>
  );
};