"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function InteractiveTextBar({ visibleItems = [] }) {
  const { t } = useLocale();
  const [selectedSlug, setSelectedSlug] = useState(
    () => visibleItems.find((c) => c.children.length > 0)?.slug || "",
  );

  const activeCategory = visibleItems.find((c) => c.slug === selectedSlug);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="sf-surface-muted rounded-3xl p-4 sm:p-5">
        <div className="sf-no-scrollbar flex items-center gap-2 overflow-x-auto">
          <Link
            href="/shop"
            className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
          >
            {t("categories.allItems")}
          </Link>

          {visibleItems.map((cat) => {
            const isSelected = cat.slug === selectedSlug;
            const hasChildren = cat.children.length > 0;

            return hasChildren ? (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSlug(isSelected ? "" : cat.slug)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-ink text-surface"
                    : "bg-surface text-ink hover:bg-primary-soft"
                }`}
              >
                {cat.name}
              </button>
            ) : (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="shrink-0 rounded-full bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-primary-soft"
              >
                {cat.name}
              </Link>
            );
          })}
        </div>

        {activeCategory && activeCategory.children.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-border-subtle">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted me-1">
              {activeCategory.name}:
            </span>
            {activeCategory.children.map((sub) => (
              <Link
                key={sub.id || sub.slug}
                href={`/category/${sub.slug}`}
                className="rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-accent hover:text-on-accent"
              >
                {sub.name}
              </Link>
            ))}
            <Link
              href={`/category/${activeCategory.slug}`}
              className="ms-auto inline-flex items-center gap-1 text-xs font-semibold text-accent"
            >
              <span>{t("categories.allItems")}</span>
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
};