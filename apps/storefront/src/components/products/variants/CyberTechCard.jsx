"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCurrency } from "@/context/CurrencyContext";
import { useLocale } from "@/context/LocaleContext";
import { InlineCartStepper } from "../shared/InlineCartStepper";
import { ProductSwatchStrip } from "../shared/ProductSwatchStrip";
import { WishlistToggleButton } from "../shared/WishlistToggleButton";

export function CyberTechCard({ product }) {
  const { formatPrice } = useCurrency();
  const { t } = useLocale();
  const [activeIdx, setActiveIdx] = useState(0);

  const variant = product.variants[activeIdx] || product.variants[0];
  const imgUrl = variant.imageUrl || product.primaryImage;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-ink p-3 text-start text-surface transition-transform duration-300 hover:-translate-y-1">
      {/* Accent Chamfer Corner Brackets (Top-End & Bottom-Start — 100% RTL Logical) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-e-0 top-0 z-20 h-11 w-11 rounded-es-2xl border-e-4 border-t-4 border-accent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 inset-s-0 z-20 h-10 w-10 rounded-se-2xl border-b-4 border-s-4 border-accent"
      />

      {/* Crisp High-Contrast Inner Media Frame */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface">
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
              sizes="(max-width: 640px) 48vw, 24vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-106"
            />
          ) : null}
        </Link>

        <div className="absolute inset-s-2.5 top-2.5 z-10">
          <WishlistToggleButton productId={product.id} />
        </div>

        <span className="absolute bottom-2.5 inset-e-2.5 z-10 rounded-ui bg-accent px-2.5 py-1 font-mono text-xs font-bold tracking-tight text-on-accent tabular-nums">
          {formatPrice(variant.price)}
        </span>
      </div>

      {/* Tactical Split Info + Swatches + Compact Inline Stepper */}
      <div className="mt-3.5 space-y-3 px-1 pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
              {product.categoryName}
            </p>
            <Link href={`/product/${product.slug}`}>
              <h3 className="mt-0.5 line-clamp-1 font-heading text-sm font-semibold text-surface">
                {product.title}
              </h3>
            </Link>
          </div>

          <span className="shrink-0 font-mono text-[10px] uppercase text-surface/60">
            {variant.stockCount > 0
              ? t("products.inStock")
              : t("products.outOfStock")}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <ProductSwatchStrip
            variants={product.variants}
            activeIndex={activeIdx}
            onSelect={setActiveIdx}
            mode="dots"
            maxVisible={4}
          />
          <InlineCartStepper product={product} variant={variant} compact />
        </div>
      </div>
    </article>
  );
};