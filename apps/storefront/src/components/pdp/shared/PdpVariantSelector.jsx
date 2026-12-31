"use client";

import { MessageCircle, ShieldCheck, Star } from "lucide-react";
import { Badge, PriceDisplay } from "@/components/ui";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { InlineCartStepper } from "@/components/products/shared/InlineCartStepper";

export function PdpVariantSelector({
  product,
  activeVariant,
  onSelectVariant,
  averageRating = 0,
  totalReviews = 0,
  compact = false,
}) {
  const { store } = useStore();
  const { t } = useLocale();

  const colors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color)
        .map((v) => [
          v.color.toLowerCase(),
          { name: v.color, hex: v.colorHex || "var(--primary)" },
        ]),
    ).values(),
  );

  const sizes = Array.from(
    new Set(product.variants.map((v) => v.size).filter(Boolean)),
  );

  const pickByColor = (colorName) => {
    const exact = product.variants.find(
      (v) =>
        v.color.toLowerCase() === colorName.toLowerCase() &&
        (!activeVariant.size || v.size === activeVariant.size),
    );
    const fallback = product.variants.find(
      (v) => v.color.toLowerCase() === colorName.toLowerCase(),
    );
    if (exact || fallback) onSelectVariant(exact || fallback);
  };

  const pickBySize = (sizeVal) => {
    const exact = product.variants.find(
      (v) =>
        v.size === sizeVal &&
        (!activeVariant.color ||
          v.color.toLowerCase() === activeVariant.color.toLowerCase()),
    );
    const fallback = product.variants.find((v) => v.size === sizeVal);
    if (exact || fallback) onSelectVariant(exact || fallback);
  };

  const waDigits = String(
    store.policies?.contactDetails?.whatsapp || store.phone || "",
  ).replace(/[^\d]/g, "");
  const waHref =
    waDigits.length >= 7
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
          `Hello ${store.storeName}, I have a question about ${product.title} (${activeVariant.sku}).`,
        )}`
      : "";

  const isLowStock =
    product.trackInventory &&
    activeVariant.stockCount > 0 &&
    activeVariant.stockCount <= 5;
  const isOut = product.trackInventory && activeVariant.stockCount <= 0;

  return (
    <div className="space-y-5 text-start">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            {product.categoryName}
          </span>
          {totalReviews > 0 || averageRating > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted tabular-nums">
              <Star className="size-3.5 fill-accent text-accent" />
              <strong className="text-ink">
                {Number(averageRating || product.rating).toFixed(1)}
              </strong>
              <span>({totalReviews || product.reviewCount})</span>
            </span>
          ) : null}
        </div>

        <h1
          className={
            compact
              ? "sf-heading-3 font-semibold text-ink"
              : "sf-heading-2 font-semibold text-ink"
          }
        >
          {product.title}
        </h1>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <PriceDisplay
            price={activeVariant.price}
            compareAtPrice={activeVariant.compareAtPrice}
            size="lg"
          />
          {isOut ? (
            <Badge tone="softAccent">{t("products.outOfStock")}</Badge>
          ) : isLowStock ? (
            <Badge tone="softAccent">
              {t("products.lowStock").replace(
                "{{count}}",
                String(activeVariant.stockCount),
              )}
            </Badge>
          ) : (
            <Badge tone="neutral">{t("products.inStock")}</Badge>
          )}
        </div>
      </div>

      {product.description ? (
        <p className="text-sm leading-relaxed text-ink-muted">
          {product.description}
        </p>
      ) : null}

      {/* Color Swatch Picker */}
      {colors.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-ink-muted">
            {t("pdp.color")}:{" "}
            <span className="font-semibold text-ink">
              {activeVariant.color}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {colors.map((c) => {
              const selected =
                c.name.toLowerCase() === activeVariant.color.toLowerCase();
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => pickByColor(c.name)}
                  aria-label={c.name}
                  aria-pressed={selected}
                  className={`inline-flex size-8 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer ${
                    selected
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : "ring-1 ring-border-strong hover:scale-105"
                  }`}
                >
                  <span
                    className="size-6 rounded-full"
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Size Pill Picker */}
      {sizes.length > 0 ? (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-ink-muted">
            {t("pdp.size")}:{" "}
            <span className="font-semibold text-ink">{activeVariant.size}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const selected = sz === activeVariant.size;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => pickBySize(sz)}
                  className={`min-w-12 rounded-full px-4 py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    selected
                      ? "bg-primary text-on-primary"
                      : "bg-surface-muted text-ink hover:bg-primary-soft"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Primary Buy Action + WhatsApp Support */}
      <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center">
        <div className="flex-1">
          <InlineCartStepper product={product} variant={activeVariant} />
        </div>

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="sf-btn sf-surface-muted inline-flex h-10 items-center justify-center gap-2 px-4 text-xs font-semibold text-ink transition-colors hover:bg-primary-soft"
          >
            <MessageCircle className="size-4 text-accent" />
            <span>{t("pdp.askWhatsapp")}</span>
          </a>
        ) : null}
      </div>

      <div className="sf-surface-muted flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs text-ink-muted">
        <ShieldCheck className="size-4 shrink-0 text-accent" />
        <span>{t("pdp.deliveryValue")}</span>
      </div>
    </div>
  );
};