import { Suspense } from "react";
import Link from "next/link";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { FullPagePdpView } from "@/components/pdp/variants/FullPagePdpView";
import { Button, EmptyState, Skeleton } from "@/components/ui";
import {
  fetchProductDetail,
  fetchProductReviews,
  fetchStoreCategories,
  fetchStoreProducts,
} from "@/lib/serverApi";
import {
  normalizeProducts,
  normalizeSingleProduct,
} from "@/lib/productNormalizer";

export async function generateMetadata({ params }) {
  const { domain, slug } = await params;
  const detailRes = await fetchProductDetail(domain, slug);
  const product = normalizeSingleProduct(detailRes?.data, slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: product.title,
    description:
      product.description?.slice(0, 155) ||
      `Shop ${product.title} online with verified checkout.`,
    alternates: { canonical: `https://${domain}/product/${product.slug}` },
    openGraph: {
      title: product.title,
      description: product.description?.slice(0, 155) || product.title,
      ...(product.primaryImage
        ? { images: [{ url: product.primaryImage }] }
        : {}),
    },
  };
}

async function DirectPdpContent({ params }) {
  const { domain, slug } = await params;
  const [catRes, detailRes, listRes] = await Promise.all([
    fetchStoreCategories(domain),
    fetchProductDetail(domain, slug),
    fetchStoreProducts(domain, { limit: 8 }),
  ]);

  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];
  const product = normalizeSingleProduct(detailRes?.data, slug);

  if (!product) {
    return (
      <>
        <StorefrontHeaderShell categories={categories} activeTab="shop" />
        <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-20">
          <EmptyState
            title="Product Not Found"
            description="This item may have been archived or moved."
            action={
              <Link href="/shop">
                <Button size="sm">Back to Shop</Button>
              </Link>
            }
            className="w-full"
          />
        </main>
        <StorefrontFooterShell categories={categories} />
      </>
    );
  }

  const reviewsRes = product.isDemoFallback
    ? null
    : await fetchProductReviews(domain, product.id);
  const related = normalizeProducts(listRes?.data?.items || []).filter(
    (p) => p.slug !== product.slug,
  );

  const primaryCat = product.categories?.[0];
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    ...(primaryCat
      ? [{ label: primaryCat.name, href: `/category/${primaryCat.slug}` }]
      : []),
    { label: product.title, href: `/product/${product.slug}` },
  ];

  return (
    <>
      <StorefrontHeaderShell categories={categories} activeTab="shop" />
      <main className="flex-1">
        <FullPagePdpView
          product={product}
          reviewsData={reviewsRes?.data || null}
          relatedProducts={related}
          breadcrumbs={breadcrumbs}
        />
      </main>
      <StorefrontFooterShell categories={categories} />
      <WhatsAppFloatingCta contextNote={`inquiring about ${product.title}`} />
      <DesignStudioDock />
    </>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto grid max-w-7xl gap-10 p-6 lg:grid-cols-2">
            <Skeleton className="aspect-square w-full" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        }
      >
        <DirectPdpContent params={params} />
      </Suspense>
    </>
  );
};