import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { PlpCatalogClient } from "@/components/plp/PlpCatalogClient";
import { PlpJsonLd } from "@/components/plp/PlpJsonLd";
import { Skeleton } from "@/components/ui";
import {
  fetchStoreBootstrap,
  fetchStoreCategories,
  fetchStoreProducts,
} from "@/lib/serverApi";

export async function generateMetadata({ params }) {
  const { domain } = await params;
  const boot = await fetchStoreBootstrap(domain);
  const storeName = boot?.data?.store_name || "Store";
  return {
    title: "Shop All Products",
    description: `Browse every curated product at ${storeName}.`,
    alternates: { canonical: `https://${domain}/shop` },
  };
}

async function ShopContent({ params, searchParams }) {
  const { domain } = await params;
  const query = await searchParams;

  const [catRes, prodRes] = await Promise.all([
    fetchStoreCategories(domain),
    fetchStoreProducts(domain, { categoryId: "all", page: 1, limit: 48 }),
  ]);

  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];
  const products = Array.isArray(prodRes?.data?.items)
    ? prodRes.data.items
    : [];
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ];

  return (
    <>
      <PlpJsonLd
        domainUrl={domain}
        pageTitle="Shop All Products"
        pagePath="/shop"
        breadcrumbs={breadcrumbs}
      />
      <StorefrontHeaderShell categories={categories} activeTab="shop" />
      <main className="flex-1">
        <PlpCatalogClient
          rawProducts={products}
          categories={categories}
          breadcrumbs={breadcrumbs}
          initialSearch={typeof query?.search === "string" ? query.search : ""}
          initialOnSale={query?.sale === "true"}
        />
      </main>
      <StorefrontFooterShell categories={categories} />
      <WhatsAppFloatingCta />
      <DesignStudioDock />
    </>
  );
}

export default function ShopPage({ params, searchParams }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-6 p-6">
            <Skeleton className="h-44 w-full" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-80 w-full" />
              ))}
            </div>
          </div>
        }
      >
        <ShopContent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
};