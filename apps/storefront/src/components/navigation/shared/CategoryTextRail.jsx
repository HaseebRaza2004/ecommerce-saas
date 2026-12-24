"use client";

import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";

export function CategoryTextRail({ categories = [] }) {
  const { t } = useLocale();
  if (!categories.length) return null;

  return (
    <nav
      aria-label={t("nav.categories")}
      className="border-t border-border-subtle bg-surface"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2.5 sm:px-6">
        <Link
          href="/shop"
          className="sf-nav-link shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink"
        >
          {t("nav.shop")}
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id || cat.slug}
            href={`/category/${cat.slug}`}
            className="sf-nav-link shrink-0 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            {cat.name}
          </Link>
        ))}
      </div>
    </nav>
  );
};