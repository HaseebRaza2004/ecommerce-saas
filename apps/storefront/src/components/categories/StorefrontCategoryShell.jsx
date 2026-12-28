"use client";

import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import {
  normalizeCategories,
  resolveCategoryPresentation,
} from "@/lib/categoryNormalizer";
import { CATEGORY_REGISTRY } from "./registry";
import { CategoryJsonLd } from "./shared/CategoryJsonLd";

export function StorefrontCategoryShell({ categories = [] }) {
  const { store } = useStore();

  if (store.ui.landingPage.showCategoryPills === false) {
    return null;
  }

  const demoCount = store.ui.previewDemoCategoryCount ?? null;
  const normalized = normalizeCategories(categories, { demoCount });
  if (!normalized.length) return null;

  const requested = store.ui.layouts.categoryStyle || "kinetic_accordion_bento";
  const resolved = resolveCategoryPresentation(requested, normalized);
  const ActiveCategoryView =
    CATEGORY_REGISTRY[resolved.activeVariant] ||
    CATEGORY_REGISTRY.kinetic_accordion_bento;

  return (
    <ErrorBoundary fallbackTitle="Categories section temporarily unavailable.">
      <CategoryJsonLd categories={normalized} domainUrl={store.domainUrl} />
      <ActiveCategoryView
        visibleItems={resolved.visibleItems}
        hasOverflow={resolved.hasOverflow}
        hiddenCount={resolved.hiddenCount}
        totalCount={resolved.totalCount}
      />
    </ErrorBoundary>
  );
};