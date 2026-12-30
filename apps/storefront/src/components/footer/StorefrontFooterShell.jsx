"use client";

import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeCategories } from "@/lib/categoryNormalizer";
import { FOOTER_REGISTRY } from "./registry";
import { FooterJsonLd } from "./shared/FooterJsonLd";

export function StorefrontFooterShell({ categories = [] }) {
  const { store } = useStore();
  const normalizedCats = normalizeCategories(categories);
  const ActiveFooter =
    FOOTER_REGISTRY[store.ui.layouts.footerStyle] ||
    FOOTER_REGISTRY.editorial_flagship;

  return (
    <ErrorBoundary fallbackTitle="Store footer temporarily unavailable.">
      <FooterJsonLd store={store} categories={normalizedCats} />
      <ActiveFooter categories={normalizedCats} />
    </ErrorBoundary>
  );
};