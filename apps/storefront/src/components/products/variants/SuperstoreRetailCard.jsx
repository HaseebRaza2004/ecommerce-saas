"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Star } from "lucide-react";
import { PriceDisplay } from "@/components/ui";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { InlineCartStepper } from "../shared/InlineCartStepper";
import { ProductSwatchStrip } from "../shared/ProductSwatchStrip";
import { WishlistToggleButton } from "../shared/WishlistToggleButton";

export function SuperstoreRetailCard({ product }) {
  const { store } = useStore();
  const { t } = useLocale();
  const [activeIdx, setActiveIdx] = useState(0);

  const variant = product.variants[activeIdx] || product.variants[0];
  const imgUrl = variant.imageUrl || product.primaryImage;
  const hasDiscount =
    variant.compareAtPrice && variant.compareAtPrice > variant.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((variant.compareAtPrice - variant.price) / variant.compareAtPrice) *
          100,
      )
    : 0;

  return (
    <article className="sf-product-surface group flex flex-col justify-between rounded-3xl p-3 text-start hover:-translate-y-1">
      <div>
        {/* Product Media Frame */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-surface">
          <Link
            href={`/product/${product.slug}`}
            aria-label={product.title}
            className="relative block size-full"
          >
            {imgUrl ? (
              <Image
                src={imgUrl}
                alt={`${product.title} - ${variant.title}`}
                fill
                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            ) : null}
          </Link>

          {hasDiscount ? (
            <span className="pointer-events-none absolute inset-s-2.5 top-2.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-on-accent tabular-nums">
              -{discountPct}% {t("common.savePercent")}
            </span>
          ) : null}

          <div className="absolute inset-e-2.5 top-2.5 flex flex-col gap-1.5">
            <WishlistToggleButton productId={product.id} />
            {store.ui.enableQuickViewModal ? (
              <Link
                href={`/product/${product.slug}`}
                aria-label={t("products.quickView")}
                className="inline-flex size-9 items-center justify-center rounded-full bg-surface/85 text-ink opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 hover:bg-surface"
              >
                <Eye className="size-4" strokeWidth={1.7} />
              </Link>
            ) : null}
          </div>
        </div>

        {/* Live Variant Thumbnail Swatches */}
        <div className="mt-3 min-h-9">
          <ProductSwatchStrip
            variants={product.variants}
            activeIndex={activeIdx}
            onSelect={setActiveIdx}
            mode="thumbnails"
            maxVisible={4}
          />
        </div>

        {/* Category + Rating Row */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            {product.categoryName}
          </span>
          {product.rating > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-ink-muted tabular-nums">
              <Star className="size-3 fill-accent text-accent" />
              {product.rating.toFixed(1)}
            </span>
          ) : null}
        </div>

        {/* Title & Live Price */}
        <Link href={`/product/${product.slug}`} className="mt-1 block">
          <h3 className="line-clamp-1 font-heading text-sm font-semibold text-ink sm:text-base">
            {product.title}
          </h3>
        </Link>

        <div className="mt-1.5">
          <PriceDisplay
            price={variant.price}
            compareAtPrice={variant.compareAtPrice}
            size="md"
          />
        </div>
      </div>

      {/* Inline Add-to-Cart -> Stepper Row */}
      <div className="mt-4">
        <InlineCartStepper product={product} variant={variant} />
      </div>
    </article>
  );
};