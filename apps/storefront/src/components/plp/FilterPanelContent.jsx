"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";

export function FilterPanelContent({
  facets,
  categories = [],
  activeCategorySlug = "",
  filters,
  onPatch,
  onReset,
}) {
  const { t } = useLocale();
  const { formatPrice } = useCurrency();

  return (
    <div className="space-y-6 text-start">
      <Input
        value={filters.search}
        onChange={(e) => onPatch("search", e.target.value)}
        placeholder={t("plp.filterSearch")}
        startIcon={<Search className="size-4" />}
      />

      {categories.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {t("nav.categories")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/shop"
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                !activeCategorySlug
                  ? "bg-primary text-on-primary"
                  : "bg-surface-muted text-ink hover:bg-primary-soft"
              }`}
            >
              {t("common.all")}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeCategorySlug === cat.slug
                    ? "bg-primary text-on-primary"
                    : "bg-surface-muted text-ink hover:bg-primary-soft"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {facets.maxPrice > facets.minPrice ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              {t("plp.filterMaxPrice")}
            </span>
            <span className="font-semibold text-ink">
              {formatPrice(filters.maxPrice ?? facets.maxPrice)}
            </span>
          </div>
          <input
            type="range"
            min={facets.minPrice}
            max={facets.maxPrice}
            value={filters.maxPrice ?? facets.maxPrice}
            onChange={(e) => onPatch("maxPrice", Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
        </div>
      ) : null}

      {facets.colors.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {t("plp.filterColor")}
          </p>
          <div className="flex flex-wrap gap-2">
            {facets.colors.map((c) => {
              const selected =
                filters.color.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => onPatch("color", selected ? "" : c.name)}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-primary text-on-primary"
                      : "bg-surface-muted text-ink hover:bg-primary-soft"
                  }`}
                >
                  <span
                    className="size-3 rounded-full ring-1 ring-border-strong"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {facets.sizes.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {t("plp.filterSize")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((sz) => {
              const selected = filters.size === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onPatch("size", selected ? "" : sz)}
                  className={`min-w-10 rounded-full px-3 py-1.5 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    selected
                      ? "bg-primary text-on-primary"
                      : "bg-surface-muted text-ink hover:bg-primary-soft"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-2.5 border-t border-border-subtle pt-4">
        <label className="flex items-center justify-between gap-3 text-xs font-medium text-ink cursor-pointer">
          <span>{t("plp.filterInStock")}</span>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onPatch("inStockOnly", e.target.checked)}
            className="size-4 accent-primary"
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-xs font-medium text-ink cursor-pointer">
          <span>{t("plp.filterOnSale")}</span>
          <input
            type="checkbox"
            checked={filters.onSaleOnly}
            onChange={(e) => onPatch("onSaleOnly", e.target.checked)}
            className="size-4 accent-primary"
          />
        </label>
      </div>

      <Button variant="outline" size="sm" onClick={onReset} className="w-full">
        {t("plp.clearFilters")}
      </Button>
    </div>
  );
}l