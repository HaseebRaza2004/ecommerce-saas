"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useWishlistStore } from "@/store/useWishlistStore";
import { PRODUCT_CARD_REGISTRY } from "@/components/products/registry";
import { PdpGallery } from "../shared/PdpGallery";
import { PdpVariantSelector } from "../shared/PdpVariantSelector";
import { PdpSpecsAccordion } from "../shared/PdpSpecsAccordion";
import { PdpJsonLd } from "../shared/PdpJsonLd";
import { ProductReviewsSection } from "../reviews/ProductReviewsSection";

export function FullPagePdpView({
  product,
  reviewsData = null,
  relatedProducts = [],
  breadcrumbs = [],
}) {
  const { store } = useStore();
  const { t } = useLocale();
  const { baseCurrency } = useCurrency();
  const [activeVariant, setActiveVariant] = useState(() => product.variants[0]);

  useEffect(() => {
    useWishlistStore.getState().trackViewed(product.slug);
  }, [product.slug]);

  const cardKey = store.ui.layouts.productCardStyle || "superstore";
  const ActiveCard =
    PRODUCT_CARD_REGISTRY[cardKey] || PRODUCT_CARD_REGISTRY.superstore;

  return (
    <article className="mx-auto w-full max-w-7xl space-y-14 px-4 pt-6 pb-20 sm:px-6">
      <PdpJsonLd
        product={product}
        reviewsData={reviewsData}
        domainUrl={store.domainUrl}
        currency={baseCurrency}
        breadcrumbs={breadcrumbs}
      />

      {/* Semantic Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"
      >
        {breadcrumbs.map((crumb, idx) => (
          <span key={crumb.href} className="inline-flex items-center gap-1.5">
            {idx > 0 ? (
              <ChevronRight className="size-3.5 rtl:rotate-180" />
            ) : null}
            {idx === breadcrumbs.length - 1 ? (
              <span className="font-medium text-ink">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="hover:text-ink">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Main 12-Col Flagship PDP Grid */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <PdpGallery product={product} activeVariant={activeVariant} />
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-6">
          <PdpVariantSelector
            product={product}
            activeVariant={activeVariant}
            onSelectVariant={setActiveVariant}
            averageRating={reviewsData?.average_rating}
            totalReviews={reviewsData?.total_reviews}
          />
          <PdpSpecsAccordion product={product} activeVariant={activeVariant} />
        </div>
      </div>

      {/* Verified Buyer Reviews */}
      <ProductReviewsSection
        productId={product.id}
        isDemo={product.isDemoFallback}
        initialReviews={reviewsData}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="space-y-6 border-t border-border-subtle pt-12 text-start">
          <h2 className="sf-heading-2 font-semibold text-ink">
            {t("pdp.relatedTitle")}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((item, idx) => (
              <ActiveCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
};