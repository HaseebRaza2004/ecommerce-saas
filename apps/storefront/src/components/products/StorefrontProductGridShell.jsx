"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeProducts } from "@/lib/productNormalizer";
import { PRODUCT_CARD_REGISTRY, PRODUCT_GRID_CLASSES } from "./registry";
import { ProductGridJsonLd } from "./shared/ProductGridJsonLd";

export function StorefrontProductGridShell({ products = [] }) {
  const { store } = useStore();
  const { t } = useLocale();
  const { baseCurrency } = useCurrency();

  if (store.ui.landingPage.showJustForYou === false) {
    return null;
  }

  const normalized = normalizeProducts(products);
  if (!normalized.length) return null;

  const styleKey = store.ui.layouts.productCardStyle || "superstore";
  const ActiveCard =
    PRODUCT_CARD_REGISTRY[styleKey] || PRODUCT_CARD_REGISTRY.superstore;
  const baseGridClass =
    PRODUCT_GRID_CLASSES[styleKey] || PRODUCT_GRID_CLASSES.superstore;
  const gridClass =
    normalized.length === 1
      ? "grid max-w-sm grid-cols-1 gap-5"
      : normalized.length === 2
        ? "grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2"
        : normalized.length === 3
          ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          : baseGridClass;

  return (
    <ErrorBoundary fallbackTitle="Products showcase temporarily unavailable.">
      <ProductGridJsonLd
        products={normalized}
        domainUrl={store.domainUrl}
        currency={baseCurrency}
      />

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 text-start">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              {t("products.eyebrow")}
            </p>
            <h2 className="sf-heading-2 font-semibold text-ink">
              {t("products.title")}
            </h2>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-primary hover:text-on-primary"
          >
            <span>{t("products.viewAll")}</span>
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
          </Link>
        </div>

        <div className={gridClass}>
          {normalized.map((product, idx) => (
            <ActiveCard
              key={product.id}
              product={product}
              index={idx}
              featured={styleKey === "bento_grid" && idx === 3}
            />
          ))}
        </div>
      </section>
    </ErrorBoundary>
  );
};