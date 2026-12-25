"use client";

import { useStore } from "@/context/StoreContext";
import { ErrorBoundary } from "@/components/ui";
import { normalizeCarouselSlides } from "@/lib/carouselNormalizer";
import { CAROUSEL_REGISTRY } from "./registry";
import { CarouselJsonLd } from "./shared/CarouselJsonLd";

export function StorefrontCarouselShell({
  categories = [],
  products = [],
  isPrimaryHero = true,
}) {
  const { store } = useStore();

  // Strict XOR rule: render Carousel only when hero_engine === "carousel"
  if (store.ui.landingPage.heroEngine !== "carousel") {
    return null;
  }

  const slides = normalizeCarouselSlides({ store, categories, products });
  const ActiveCarousel =
    CAROUSEL_REGISTRY[store.ui.layouts.carouselStyle] ||
    CAROUSEL_REGISTRY.cinematic_editorial;

  return (
    <ErrorBoundary fallbackTitle="Featured showcase temporarily unavailable.">
      <CarouselJsonLd slides={slides} domainUrl={store.domainUrl} />
      <ActiveCarousel slides={slides} isPrimaryHero={isPrimaryHero} />
    </ErrorBoundary>
  );
};