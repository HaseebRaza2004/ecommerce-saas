"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { BottomSheet, Button, EmptyState, Select } from "@/components/ui";
import { normalizeProducts } from "@/lib/productNormalizer";
import {
  extractFilterFacets,
  filterAndSortProducts,
  SMART_FILTER_MIN_ITEMS,
} from "@/lib/plpFilters";
import {
  PRODUCT_CARD_REGISTRY,
  PRODUCT_GRID_CLASSES,
} from "@/components/products/registry";
import { CategoryBannerHeader } from "./CategoryBannerHeader";
import { FilterPanelContent } from "./FilterPanelContent";

const DEFAULT_FILTERS = {
  search: "",
  color: "",
  size: "",
  maxPrice: null,
  inStockOnly: false,
  onSaleOnly: false,
  sortBy: "featured",
};

export function PlpCatalogClient({
  rawProducts = [],
  categories = [],
  activeCategory = null,
  breadcrumbs = [],
  initialSearch = "",
  initialOnSale = false,
}) {
  const { store } = useStore();
  const { t } = useLocale();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    search: initialSearch,
    onSaleOnly: initialOnSale,
  }));

  const normalized = useMemo(
    () => normalizeProducts(rawProducts),
    [rawProducts],
  );
  const facets = useMemo(() => extractFilterFacets(normalized), [normalized]);
  const visibleProducts = useMemo(
    () => filterAndSortProducts(normalized, filters),
    [normalized, filters],
  );

  // Smart Conditional Filters: auto-hide heavy sidebar for small catalogs (1-5 items)
  const showSmartFilters = normalized.length >= SMART_FILTER_MIN_ITEMS;

  const patchFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));
  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const styleKey = store.ui.layouts.productCardStyle || "superstore";
  const ActiveCard =
    PRODUCT_CARD_REGISTRY[styleKey] || PRODUCT_CARD_REGISTRY.superstore;
  const gridClass = showSmartFilters
    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
    : PRODUCT_GRID_CLASSES[styleKey] || PRODUCT_GRID_CLASSES.superstore;

  const sortOptions = [
    { value: "featured", label: t("plp.sortFeatured") },
    { value: "price_asc", label: t("plp.sortPriceAsc") },
    { value: "price_desc", label: t("plp.sortPriceDesc") },
    { value: "rating", label: t("plp.sortRating") },
  ];

  return (
    <div className="pb-16">
      <CategoryBannerHeader
        title={activeCategory ? activeCategory.name : t("plp.allProductsTitle")}
        subtitle={
          activeCategory
            ? `${activeCategory.name} — ${store.storeName}`
            : t("plp.allProductsSub")
        }
        imageUrl={activeCategory?.imageUrl || ""}
        itemCount={visibleProducts.length}
        breadcrumbs={breadcrumbs}
        subCategories={activeCategory?.children || []}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6">
        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {showSmartFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden"
              >
                <SlidersHorizontal className="size-3.5" />
                <span>{t("plp.filters")}</span>
              </Button>
            ) : null}
            <span className="text-xs font-medium text-ink-muted tabular-nums">
              {visibleProducts.length} {t("plp.itemsCount")}
            </span>
          </div>

          <div className="w-48">
            <Select
              options={sortOptions}
              value={filters.sortBy}
              onChange={(val) => patchFilter("sortBy", val)}
              placeholder={t("plp.sortLabel")}
            />
          </div>
        </div>

        {/* Main PLP Layout */}
        <div
          className={
            showSmartFilters
              ? "grid items-start gap-8 lg:grid-cols-[260px_1fr]"
              : ""
          }
        >
          {showSmartFilters ? (
            <aside className="sf-surface sticky top-24 hidden rounded-3xl p-5 lg:block">
              <FilterPanelContent
                facets={facets}
                categories={categories}
                activeCategorySlug={activeCategory?.slug || ""}
                filters={filters}
                onPatch={patchFilter}
                onReset={resetFilters}
              />
            </aside>
          ) : null}

          <div>
            {visibleProducts.length === 0 ? (
              <EmptyState
                title={t("plp.noMatchesTitle")}
                description={t("plp.noMatchesBody")}
                action={
                  <Button size="sm" onClick={resetFilters}>
                    {t("plp.clearFilters")}
                  </Button>
                }
              />
            ) : (
              <div className={gridClass}>
                {visibleProducts.map((product, idx) => (
                  <ActiveCard
                    key={product.id}
                    product={product}
                    index={idx}
                    featured={styleKey === "bento_grid" && idx === 3}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Up BottomSheet Filters */}
      {showSmartFilters ? (
        <BottomSheet
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={t("plp.filters")}
        >
          <FilterPanelContent
            facets={facets}
            categories={categories}
            activeCategorySlug={activeCategory?.slug || ""}
            filters={filters}
            onPatch={patchFilter}
            onReset={resetFilters}
          />
        </BottomSheet>
      ) : null}
    </div>
  );
};