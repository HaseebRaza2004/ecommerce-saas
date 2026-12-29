import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontHeroShell } from "@/components/hero/StorefrontHeroShell";
import { StorefrontCarouselShell } from "@/components/carousel/StorefrontCarouselShell";
import { StorefrontCategoryShell } from "@/components/categories/StorefrontCategoryShell";
import { StorefrontProductGridShell } from "@/components/products/StorefrontProductGridShell";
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
      <main className="flex-1 pb-24 md:pb-16">
        <StorefrontHeroShell categories={categories} />
        <StorefrontCarouselShell categories={categories} isPrimaryHero />
        <StorefrontCategoryShell categories={categories} />
        <StorefrontProductGridShell products={products} />
      </main>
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