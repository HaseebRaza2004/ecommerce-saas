import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { HeaderStudioShowcase } from "@/components/foundation/HeaderStudioShowcase";
import { fetchStoreCategories } from "@/lib/serverApi";

async function StoreHomeContent({ params }) {
  const { domain } = await params;
  const catRes = await fetchStoreCategories(domain);
  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];

  return (
    <>
      <StorefrontHeaderShell categories={categories} activeTab="home" />
      <HeaderStudioShowcase />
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