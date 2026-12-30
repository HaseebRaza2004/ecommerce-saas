"use client";

import { useMemo } from "react";
import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeProducts } from "@/lib/productNormalizer";
import {
  extractFlashSaleDeals,
  resolveFlashExpiryMs,
} from "@/lib/flashSaleHelper";
import { useCountdown } from "@/hooks/useCountdown";
import { FLASH_SALE_REGISTRY } from "./registry";

export function StorefrontFlashSaleShell({ products = [] }) {
  const { store } = useStore();
  const targetMs = useMemo(
    () => resolveFlashExpiryMs(store.ui.flashSaleEndsAt),
    [store.ui.flashSaleEndsAt],
  );
  const countdown = useCountdown(targetMs);

  // Auto-hide strictly if toggled OFF in Admin Console or timer has expired
  if (store.ui.landingPage.showFlashSale === false || countdown.expired) {
    return null;
  }

  const normalized = normalizeProducts(products);
  const deals = extractFlashSaleDeals(normalized);

  // Auto-hide strictly if zero products have active discounts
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