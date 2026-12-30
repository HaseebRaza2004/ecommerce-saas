import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontHeroShell } from "@/components/hero/StorefrontHeroShell";
import { StorefrontCarouselShell } from "@/components/carousel/StorefrontCarouselShell";
import { StorefrontCategoryShell } from "@/components/categories/StorefrontCategoryShell";
import { StorefrontFlashSaleShell } from "@/components/flash-sale/StorefrontFlashSaleShell";
import { StorefrontProductGridShell } from "@/components/products/StorefrontProductGridShell";
import { StorefrontPromoBannerShell } from "@/components/promo/StorefrontPromoBannerShell";
import { StoreTrustBar } from "@/components/promo/StoreTrustBar";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { fetchStoreCategories, fetchStoreProducts } from "@/lib/serverApi";

async function StoreHomeContent({ params }) {
  const { domain } = await params;
  const [catRes, prodRes] = await Promise.all([
    fetchStoreCategories(domain),
    fetchStoreProducts(domain, { limit: 12 }),
  ]);

  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];
  const products = Array.isArray(prodRes?.data?.items)
    ? prodRes.data.items
    : [];

  return (
    <>
      <StorefrontHeaderShell categories={categories} activeTab="home" />
      <main className="flex-1">
        <StorefrontHeroShell categories={categories} />
        <StorefrontCarouselShell categories={categories} isPrimaryHero />
        <StorefrontCategoryShell categories={categories} />
        <StorefrontFlashSaleShell products={products} />
        <StorefrontProductGridShell products={products} />
        <StorefrontPromoBannerShell />
        <StoreTrustBar />
      </main>
      <StorefrontFooterShell categories={categories} />
      <WhatsAppFloatingCta />
      <DesignStudioDock />
    </>
  );
}

export default function TenantHomePage({ params }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense fallback={null}>
        <StoreHomeContent params={params} />
      </Suspense>
    </>
  );
};