"use client";

import { useState } from "react";
import Image from "next/image";
import { WishlistToggleButton } from "@/components/products/shared/WishlistToggleButton";

export function PdpGallery({ product, activeVariant, compact = false }) {
  const [manualPick, setManualPick] = useState({ variantId: "", url: "" });
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [zoomed, setZoomed] = useState(false);

  const uniqueImages = Array.from(
    new Set(
      [
        activeVariant?.imageUrl,
        product.primaryImage,
        product.secondaryImage,
        ...product.variants.map((v) => v.imageUrl),
      ].filter(Boolean),
    ),
  );

  const activeUrl =
    manualPick.variantId === activeVariant.id && manualPick.url
      ? manualPick.url
      : activeVariant?.imageUrl || uniqueImages[0] || "";

  const handleMouseMove = (e) => {
    if (compact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  return (
    <div className="space-y-3">
      <div
        onMouseEnter={() => !compact && setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        className={`relative w-full overflow-hidden rounded-3xl bg-surface-muted ${
          compact
            ? "aspect-square"
            : "aspect-4/5 sm:aspect-square cursor-zoom-in"
        }`}
      >
        {activeUrl ? (
          <Image
            src={activeUrl}
            alt={`${product.title} — ${activeVariant.title}`}
            fill
            priority
            fetchPriority="high"
            sizes={
              compact
                ? "(max-width: 768px) 92vw, 420px"
                : "(max-width: 1024px) 100vw, 50vw"
            }
            style={zoomed ? { transformOrigin: zoomOrigin } : undefined}
            className={`object-cover transition-transform duration-300 ease-out ${
              zoomed ? "scale-150" : "scale-100"
            }`}
          />
        ) : null}

        <div className="absolute inset-e-3 top-3 z-10">
          <WishlistToggleButton productId={product.id} />
        </div>
      </div>

      {uniqueImages.length > 1 ? (
        <div className="sf-no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {uniqueImages.map((url, idx) => {
            const isSelected = url === activeUrl;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() =>
                  setManualPick({ variantId: activeVariant.id, url })
                }
                aria-label={`View gallery photo ${idx + 1}`}
                className={`relative size-16 shrink-0 overflow-hidden rounded-2xl bg-surface-muted transition-opacity cursor-pointer sm:size-20 ${
                  isSelected
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                    : "opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={url}
                  alt={product.title}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};