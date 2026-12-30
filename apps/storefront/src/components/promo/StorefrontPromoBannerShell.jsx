"use client";

import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { PROMO_BANNER_REGISTRY } from "./registry";

export function StorefrontPromoBannerShell() {
  const { store } = useStore();
  if (store.ui.landingPage.showPromoBanners === false) return null;

  const ActivePromo =
    PROMO_BANNER_REGISTRY[store.ui.layouts.promoBannerStyle] ||
    PROMO_BANNER_REGISTRY.split_editorial_cta;

  const firstBanner = store.ui.heroBanners?.[1] || store.ui.heroBanners?.[0];
  const imageUrl =
    typeof firstBanner === "string" ? firstBanner : firstBanner?.imageUrl || "";

  return (
    <ErrorBoundary fallbackTitle="Promotional showcase temporarily unavailable.">
      <ActivePromo imageUrl={imageUrl} />
    </ErrorBoundary>
  );
};