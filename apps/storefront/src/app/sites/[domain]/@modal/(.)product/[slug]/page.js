import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { InterceptedPdpOverlay } from "@/components/pdp/InterceptedPdpOverlay";
import {
  fetchProductDetail,
  fetchProductReviews,
  fetchStoreProducts,
} from "@/lib/serverApi";
import {
  normalizeProducts,
  normalizeSingleProduct,
} from "@/lib/productNormalizer";

async function InterceptedPdpContent({ params }) {
  const { domain, slug } = await params;
  const [detailRes, listRes] = await Promise.all([
    fetchProductDetail(domain, slug),
    fetchStoreProducts(domain, { limit: 8 }),
  ]);

  const product = normalizeSingleProduct(detailRes?.data, slug);
  if (!product) return null;

  const reviewsRes = product.isDemoFallback
    ? null
    : await fetchProductReviews(domain, product.id);

  const related = normalizeProducts(listRes?.data?.items || []).filter(
    (p) => p.slug !== product.slug,
  );

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: product.title, href: `/product/${product.slug}` },
  ];

  return (
    <InterceptedPdpOverlay
      product={product}
      reviewsData={reviewsRes?.data || null}
      relatedProducts={related}
      breadcrumbs={breadcrumbs}
    />
  );
}

export default function InterceptedProductPage({ params }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense fallback={null}>
        <InterceptedPdpContent params={params} />
      </Suspense>
    </>
  );
};