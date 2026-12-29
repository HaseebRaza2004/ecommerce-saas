"use client";

import Image from "next/image";

export function ProductSwatchStrip({
  variants = [],
  activeIndex = 0,
  onSelect,
  mode = "dots",
  maxVisible = 4,
}) {
  if (variants.length <= 1) return null;

  const visible = variants.slice(0, maxVisible);
  const overflow = variants.length - visible.length;

  return (
    <div
      role="radiogroup"
      aria-label="Product color variants"
      className="flex flex-wrap items-center gap-1.5"
    >
      {visible.map((variant, idx) => {
        const selected = idx === activeIndex;

        if (mode === "thumbnails" && variant.imageUrl) {
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={variant.color || variant.title}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelect(idx);
              }}
              className={`relative size-9 overflow-hidden rounded-lg bg-surface transition-transform active:scale-95 cursor-pointer ${
                selected
                  ? "ring-2 ring-accent ring-offset-1 ring-offset-surface"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={variant.imageUrl}
                alt={variant.color || variant.title}
                fill
                sizes="36px"
                className="object-cover"
              />
            </button>
          );
        }

        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={variant.color || variant.title}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect(idx);
            }}
            className={`inline-flex size-5 items-center justify-center rounded-full transition-transform active:scale-90 cursor-pointer ${
              selected
                ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                : "ring-1 ring-border-strong hover:scale-110"
            }`}
          >
            <span
              className="size-3.5 rounded-full"
              style={{
                backgroundColor: variant.colorHex || "var(--primary)",
              }}
            />
          </button>
        );
      })}

      {overflow > 0 ? (
        <span className="ps-1 text-[11px] font-semibold text-accent tabular-nums">
          +{overflow}
        </span>
      ) : null}
    </div>
  );
};