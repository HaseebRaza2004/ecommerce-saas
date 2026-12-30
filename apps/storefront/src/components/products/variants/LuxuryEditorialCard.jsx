"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PriceDisplay } from "@/components/ui";
import { InlineCartStepper } from "../shared/InlineCartStepper";
import { ProductSwatchStrip } from "../shared/ProductSwatchStrip";
import { WishlistToggleButton } from "../shared/WishlistToggleButton";

export function LuxuryEditorialCard({ product }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const variant = product.variants[activeIdx] || product.variants[0];
  const imgUrl = variant.imageUrl || product.primaryImage;
  const hoverImg =
    activeIdx === 0 &&
    product.secondaryImage &&
    product.secondaryImage !== imgUrl
      ? product.secondaryImage
      : "";

  return (
    <article className="group flex flex-col text-start">
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-xl bg-surface-muted">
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
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : null}

          {hoverImg ? (
            <Image
              src={hoverImg}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
              className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          ) : null}
        </Link>

        <div className="absolute inset-e-3 top-3">
          <WishlistToggleButton productId={product.id} />
        </div>

        {/* Minimal Hover-to-Add Dock (Always visible on touch devices) */}
        <div className="absolute inset-x-3 bottom-3 transition-[opacity,transform] duration-300 lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          <InlineCartStepper product={product} variant={variant} />
        </div>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {product.categoryName}
          </p>
          <Link href={`/product/${product.slug}`}>
            <h3 className="truncate font-heading text-sm font-medium text-ink sm:text-[15px]">
              {product.title}
            </h3>
          </Link>
        </div>

        <PriceDisplay
          price={variant.price}
          compareAtPrice={variant.compareAtPrice}
          size="sm"
          className="shrink-0 justify-end"
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <ProductSwatchStrip
          variants={product.variants}
          activeIndex={activeIdx}
          onSelect={setActiveIdx}
          mode="dots"
          maxVisible={5}
        />
        <span className="text-[11px] text-ink-muted">
          {variant.color || variant.title}
        </span>
      </div>
    </article>
  );
};