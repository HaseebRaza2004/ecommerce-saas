"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { CategoryMonogram } from "../shared/CategoryMonogram";

export function SpotlightStoryStrip({
  visibleItems = [],
  hasOverflow = false,
  hiddenCount = 0,
  totalCount = 0,
}) {
  const { t, isRtl } = useLocale();
  const railRef = useRef(null);

  const scrollByAmount = (direction) => {
    if (!railRef.current) return;
    const step = 320 * (isRtl ? -direction : direction);
    railRef.current.scrollBy({ left: step, behavior: "smooth" });
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="space-y-1 text-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            {t("categories.eyebrow")}
          </p>
          <h2 className="sf-heading-2 font-semibold text-ink">
            {t("categories.title")}
            <span className="ms-2 text-sm font-normal text-ink-muted tabular-nums">
              ({totalCount})
            </span>
          </h2>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={t("categories.scrollPrev")}
            className="sf-surface-muted inline-flex size-10 items-center justify-center rounded-full text-ink transition-transform active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={t("categories.scrollNext")}
            className="sf-surface-muted inline-flex size-10 items-center justify-center rounded-full text-ink transition-transform active:scale-95 cursor-pointer"
          >
            <ArrowRight className="size-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="sf-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:gap-6"
      >
        {visibleItems.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group flex w-28 shrink-0 snap-start flex-col items-center gap-3 text-center sm:w-36"
          >
            <div className="relative size-24 overflow-hidden rounded-[28px] bg-surface-muted p-1 transition-transform duration-300 group-hover:-translate-y-1 sm:size-32">
              <div className="relative size-full overflow-hidden rounded-3xl">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="128px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <CategoryMonogram name={cat.name} />
                )}
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[28px] ring-2 ring-transparent transition-colors duration-300 group-hover:ring-accent"
              />
            </div>

            <div className="space-y-0.5">
              <p className="line-clamp-1 text-xs font-semibold text-ink sm:text-sm">
                {cat.name}
              </p>
              <p className="text-[11px] text-ink-muted">{cat.parentLabel}</p>
            </div>
          </Link>
        ))}

        {hasOverflow ? (
          <Link
            href="/shop"
            className="group flex w-28 shrink-0 snap-start flex-col items-center gap-3 text-center sm:w-36"
          >
            <div className="flex size-24 flex-col items-center justify-center gap-1 rounded-[28px] bg-primary text-on-primary transition-transform duration-300 group-hover:-translate-y-1 sm:size-32">
              <LayoutGrid className="size-6" />
              <span className="text-xs font-semibold tabular-nums">
                +{hiddenCount}
              </span>
            </div>
            <p className="text-xs font-semibold text-ink sm:text-sm">
              {t("categories.seeAll")}
            </p>
          </Link>
        ) : null}
      </div>
    </section>
  );
};