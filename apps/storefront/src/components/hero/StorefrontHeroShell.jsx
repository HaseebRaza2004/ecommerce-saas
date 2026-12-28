"use client";

import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeHeroData } from "@/lib/heroNormalizer";
import { HERO_REGISTRY } from "./registry";
import { HeroJsonLd } from "./shared/HeroJsonLd";

export function StorefrontHeroShell({ categories = [] }) {
  const { store } = useStore();

  // Strict XOR rule: render Hero only when heroEngine === "single_image_banner"
  if (store.ui.landingPage.heroEngine !== "single_image_banner") {
    return null;
  }

  const data = normalizeHeroData({ store, categories });
  const ActiveHero =
    HERO_REGISTRY[store.ui.layouts.heroStyle] ||
    HERO_REGISTRY.architectural_editorial;

  return (
    <ErrorBoundary fallbackTitle="Hero showcase temporarily unavailable.">
      <HeroJsonLd store={store} />
      <ActiveHero data={data} />
    </ErrorBoundary>
  );
};