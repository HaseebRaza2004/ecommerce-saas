import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { PlpCatalogClient } from "@/components/plp/PlpCatalogClient";
import { PlpJsonLd } from "@/components/plp/PlpJsonLd";
import { Skeleton } from "@/components/ui";
import { fetchStoreCategories, fetchStoreProducts } from "@/lib/serverApi";
import { findCategoryTrail } from "@/lib/plpFilters";
import { normalizeCategories } from "@/lib/categoryNormalizer";

export async function generateMetadata({ params }) {
  const { domain, slug } = await params;
  const catRes = await fetchStoreCategories(domain);
  const tree = normalizeCategories(catRes?.data?.tree || []);
  const trail = findCategoryTrail(tree, slug);
  const active = trail[trail.length - 1];
  const title = active?.name || slug.replace(/-/g, " ");

  return {
    title,
    description: `Explore ${title} online with fast dispatch and verified checkout.`,
    alternates: { canonical: `https://${domain}/category/${slug}` },
  };
}

async function CategoryContent({ params }) {
  const { domain, slug } = await params;
  const catRes = await fetchStoreCategories(domain);
  const rawTree = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];
  const tree = normalizeCategories(rawTree);
  const trail = findCategoryTrail(tree, slug);
  const active = trail[trail.length - 1] || {
    id: "all",
    name: slug.replace(/-/g, " "),
    slug,
    imageUrl: "",
    children: [],
  };

  const isRealUuid = /^[0-9a-f-]{36}$/i.test(String(active.id || ""));
  const prodRes = await fetchStoreProducts(domain, {
    categoryId: isRealUuid ? active.id : "all",
    page: 1,
    limit: 48,
  });

  const products = Array.isArray(prodRes?.data?.items)
    ? prodRes.data.items
    : [];
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...trail.map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
  ];

  return (
    <>
      <PlpJsonLd
        domainUrl={domain}
        pageTitle={active.name}
        pagePath={`/category/${slug}`}
        breadcrumbs={breadcrumbs}
      />
      <StorefrontHeaderShell categories={rawTree} activeTab="shop" />
      <main className="flex-1">
        <PlpCatalogClient
          rawProducts={products}
          categories={rawTree}
          activeCategory={active}
          breadcrumbs={breadcrumbs}
        />
      </main>
      <StorefrontFooterShell categories={rawTree} />
      <WhatsAppFloatingCta contextNote={`inquiring about ${active.name}`} />
      <DesignStudioDock />
    </>
  );
}

export default function CategoryPage({ params }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-6 p-6">
            <Skeleton className="h-52 w-full" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-80 w-full" />
              ))}
            </div>
          </div>
        }
      >
        <CategoryContent params={params} />
      </Suspense>
    </>
  );
};