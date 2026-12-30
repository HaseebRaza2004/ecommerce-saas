"use client";

import { useMemo } from "react";
import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeProducts } from "@/lib/productNormalizer";
import { DEMO_PRODUCTS } from "@/data/productsDemo.data";
import {
  extractFlashSaleDeals,
  resolveFlashExpiryMs,
} from "@/lib/flashSaleHelper";
import { useCountdown } from "@/hooks/useCountdown";
import { FLASH_SALE_REGISTRY } from "./registry";

export function StorefrontFlashSaleShell({ products = [] }) {
  const { store, isPreview } = useStore();
  const targetMs = useMemo(
    () => resolveFlashExpiryMs(store.ui.flashSaleEndsAt),
    [store.ui.flashSaleEndsAt],
  );
  const countdown = useCountdown(targetMs);

  if (store.ui.landingPage.showFlashSale === false || countdown.expired) {
    return null;
  }

  const normalized = normalizeProducts(products);
  let deals = extractFlashSaleDeals(normalized);

  // In Preview / Live Studio demo mode, show demo flash deals if DB has 0 discounted items
  if (!deals.length && (isPreview || store.ui.previewDemoFlashDeals)) {
    deals = extractFlashSaleDeals(normalizeProducts(DEMO_PRODUCTS));
  }

  if (!deals.length) return null;

  const ActiveFlashSale =
    FLASH_SALE_REGISTRY[store.ui.layouts.flashSaleStyle] ||
    FLASH_SALE_REGISTRY.kinetic_deal_rail;

  return (
    <ErrorBoundary fallbackTitle="Flash sale deals temporarily unavailable.">
      <ActiveFlashSale deals={deals} countdown={countdown} />
    </ErrorBoundary>
  );
};