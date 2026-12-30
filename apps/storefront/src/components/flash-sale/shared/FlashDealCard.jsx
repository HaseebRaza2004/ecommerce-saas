"use client";

import Image from "next/image";
import Link from "next/link";
import { Flame } from "lucide-react";
import { PriceDisplay } from "@/components/ui";
import { useLocale } from "@/context/LocaleContext";
import { InlineCartStepper } from "@/components/products/shared/InlineCartStepper";

export function FlashDealCard({ deal, className = "" }) {
  const { t } = useLocale();
  const { product, variant, discountPct, stock, fillPct } = deal;
  const imgUrl = variant.imageUrl || product.primaryImage;

  return (
    <article
      className={`sf-surface group flex flex-col justify-between rounded-3xl p-3.5 text-start transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      <div>
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-4/3 w-full overflow-hidden rounded-2xl bg-surface-muted"
        >
          {imgUrl ? (
            <Image
              src={imgUrl}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 78vw, 300px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : null}

          <span className="absolute inset-s-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-on-accent tabular-nums">
            <Flame className="size-3" />-{discountPct}%
          </span>
        </Link>

        <div className="mt-3 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {product.categoryName}
          </p>
          <Link href={`/product/${product.slug}`}>
            <h3 className="line-clamp-1 font-heading text-sm font-semibold text-ink sm:text-base">
              {product.title}
            </h3>
          </Link>
          <PriceDisplay
            price={variant.price}
            compareAtPrice={variant.compareAtPrice}
            size="md"
          />
        </div>

        {/* Scarcity Stock Progress Bar */}
        {product.trackInventory && stock > 0 ? (
          <div className="mt-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] tabular-nums">
              <span className="font-medium text-accent">
                {stock} {t("flashSale.leftInStock")}
              </span>
              <span className="text-ink-muted">{fillPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="sf-stock-bar h-full rounded-full"
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <InlineCartStepper product={product} variant={variant} />
      </div>
    </article>
  );
};