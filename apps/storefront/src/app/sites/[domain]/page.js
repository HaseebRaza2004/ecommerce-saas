import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontHeroShell } from "@/components/hero/StorefrontHeroShell";
import { StorefrontCarouselShell } from "@/components/carousel/StorefrontCarouselShell";
import { StorefrontCategoryShell } from "@/components/categories/StorefrontCategoryShell";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { fetchStoreCategories } from "@/lib/serverApi";

async function StoreHomeContent({ params }) {
  const { domain } = await params;
  const catRes = await fetchStoreCategories(domain);
  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];

  return (
    <>
      <StorefrontHeaderShell categories={categories} activeTab="home" />
      <main className="flex-1 pb-24 md:pb-16">
        <StorefrontHeroShell categories={categories} />
        <StorefrontCarouselShell categories={categories} isPrimaryHero />
        <StorefrontCategoryShell categories={categories} />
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