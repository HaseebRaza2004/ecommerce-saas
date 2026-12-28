"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { CategorySectionHeader } from "../shared/CategorySectionHeader";
import { CategoryMonogram } from "../shared/CategoryMonogram";

function splitIntoRows(items) {
  if (items.length <= 3) return [items];
  if (items.length === 4) return [items.slice(0, 2), items.slice(2, 4)];
  return [items.slice(0, 3), items.slice(3, 6)];
}

function AccordionBentoRow({ items, defaultActive, tintOffset = 0 }) {
  const { t } = useLocale();
  const [activeIdx, setActiveIdx] = useState(defaultActive);
  const safeActive = activeIdx < items.length ? activeIdx : 0;

  return (
    <div className="flex flex-col gap-4 lg:h-67 lg:flex-row">
      {items.map((item, idx) => {
        const isActive = idx === safeActive;
        const tintClass = `sf-cat-tint-${(tintOffset + idx) % 6}`;

        if (item.isSeeAll) {
          return (
            <Link
              key="see-all-categories"
              href="/shop"
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              className={`sf-cat-card sf-bento-expand group relative flex min-h-52.5 flex-col justify-between overflow-hidden rounded-3xl bg-primary p-6 text-start text-on-primary lg:min-h-0 ${
                isActive ? "lg:flex-[1.85]" : "lg:flex-1"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-75">
                  +{item.hiddenCount} {t("categories.moreLabel")}
                </span>
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-on-primary/15">
                  <LayoutGrid className="size-4" />
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="font-heading text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                  {t("categories.seeAll")}
                </h3>
                <p
                  className={`max-w-xs text-xs opacity-75 transition-opacity duration-300 ${
                    isActive ? "opacity-80" : "lg:opacity-0"
                  }`}
                >
                  {t("categories.seeAllSub")}
                </p>
                <span className="sf-sheen-btn inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-on-accent">
                  <span>{t("categories.allItems")}</span>
                  <ArrowRight className="size-3.5 rtl:rotate-180" />
                </span>
              </div>
            </Link>
          );
        }

        return (
          <Link
            key={item.id}
            href={`/category/${item.slug}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
            className={`sf-cat-card sf-bento-expand group relative flex min-h-55 flex-col justify-between overflow-hidden rounded-3xl p-6 text-start lg:min-h-0 ${tintClass} ${
              isActive ? "lg:flex-[1.95]" : "lg:flex-1"
            }`}
          >
            {/* Start Content Column */}
            <div className="relative z-10 flex max-w-[65%] flex-col items-start gap-1.5">
              <span className="text-[11px] font-medium tracking-wide text-ink-muted">
                {item.parentLabel}
              </span>
              <h3 className="font-heading text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">
                {item.name}
              </h3>

              {/* Smoothly revealed Shop Now pill CTA on active expanded card */}
              <div
                className={`mt-3 transition-[opacity,transform] duration-350 ease-out ${
                  isActive
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2 opacity-100 lg:pointer-events-none lg:opacity-0"
                }`}
              >
                <span className="sf-btn sf-sheen-btn inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-on-primary">
                  <span>{t("categories.shopNow")}</span>
                  <ArrowRight className="size-3.5 rtl:rotate-180" />
                </span>
              </div>
            </div>

            {/* Anchored Bottom-End Framed Visual (Looks premium with ANY real merchant photo) */}
            <div
              className={`pointer-events-none absolute bottom-3 inset-e-3 overflow-hidden rounded-2xl transition-[width,height,transform] duration-500 ease-out ${
                isActive
                  ? "size-36 scale-100 sm:size-44 lg:size-48"
                  : "size-28 scale-95 sm:size-32 lg:size-32"
              }`}
            >
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="(max-width: 1024px) 45vw, 240px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <CategoryMonogram name={item.name} />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function KineticAccordionBento({
  visibleItems = [],
  hasOverflow = false,
  hiddenCount = 0,
  totalCount = 0,
}) {
  const slots = hasOverflow
    ? [...visibleItems, { isSeeAll: true, hiddenCount }]
    : visibleItems;
  const rows = splitIntoRows(slots);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <CategorySectionHeader totalCount={totalCount} />
      <div className="flex flex-col gap-4">
        {rows.map((rowItems, rIdx) => (
          <AccordionBentoRow
            key={`row-${rIdx}`}
            items={rowItems}
            defaultActive={rIdx === 0 ? 0 : rowItems.length - 1}
            tintOffset={rIdx * 3}
          />
        ))}
      </div>
    </section>
  );
};