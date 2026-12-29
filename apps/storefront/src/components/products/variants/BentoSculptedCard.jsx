"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCurrency } from "@/context/CurrencyContext";
import { InlineCartStepper } from "../shared/InlineCartStepper";
import { ProductSwatchStrip } from "../shared/ProductSwatchStrip";
import { WishlistToggleButton } from "../shared/WishlistToggleButton";

export function BentoSculptedCard({ product, featured = false, index = 0 }) {
  const { formatPrice } = useCurrency();
  const [activeIdx, setActiveIdx] = useState(0);

  const variant = product.variants[activeIdx] || product.variants[0];
  const imgUrl = variant.imageUrl || product.primaryImage;
  const tintClass = `sf-cat-tint-${index % 6}`;

  return (
    <article
      className={`sf-cat-card group relative overflow-hidden rounded-ss-[38px] rounded-ee-[38px] rounded-se-2xl rounded-es-2xl p-5 sm:p-6 transition-transform duration-350 hover:-translate-y-1 ${tintClass} ${
        featured
          ? "flex flex-col justify-between gap-6 sm:col-span-2 sm:flex-row sm:items-center"
          : "flex flex-col justify-between gap-5 text-center"
      }`}
    >
      <div className="absolute inset-e-4 top-4 z-20">
        <WishlistToggleButton productId={product.id} />
      </div>

      {/* Narrative Block */}
      <div
        className={`relative z-10 flex flex-col gap-2 ${
          featured
            ? "items-start text-start sm:max-w-[52%]"
            : "items-center text-center"
        }`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          {product.categoryName}
        </span>
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-heading text-lg font-bold uppercase tracking-tight text-ink sm:text-xl">
            {product.title}
          </h3>
        </Link>
        {product.description ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
            {product.description}
          </p>
        ) : null}

        <div className="pt-1">
          <ProductSwatchStrip
            variants={product.variants}
            activeIndex={activeIdx}
            onSelect={setActiveIdx}
            mode="dots"
            maxVisible={4}
          />
        </div>

        {featured ? (
          <div className="mt-3 w-full max-w-48">
            <InlineCartStepper product={product} variant={variant} />
          </div>
        ) : null}
      </div>

      {/* Circular Tonal Spotlight Stage + Floating Accent Price Ribbon */}
      <Link
        href={`/product/${product.slug}`}
        aria-label={product.title}
        className={`relative mx-auto flex shrink-0 items-center justify-center ${
          featured ? "size-44 sm:size-52" : "size-44 sm:size-48"
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full transition-transform duration-500 group-hover:scale-105"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 26%, var(--surface)) 0%, color-mix(in srgb, var(--primary) 12%, transparent) 72%)",
          }}
        />

        <div className="relative z-10 size-36 overflow-hidden rounded-full sm:size-40">
          {imgUrl ? (
            <Image
              src={imgUrl}
              alt={`${product.title} - ${variant.title}`}
              fill
              sizes="180px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            />
          ) : null}
        </div>

        <span className="absolute inset-e-0 top-1/2 z-20 -translate-y-1/2 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-on-accent tabular-nums">
          {formatPrice(variant.price)}
        </span>
      </Link>

      {!featured ? (
        <div className="relative z-10">
          <InlineCartStepper product={product} variant={variant} />
        </div>
      ) : null}
    </article>
  );
}