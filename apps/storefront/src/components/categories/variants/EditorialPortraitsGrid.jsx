"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { CategorySectionHeader } from "../shared/CategorySectionHeader";
import { CategoryMonogram } from "../shared/CategoryMonogram";

export function EditorialPortraitsGrid({
  visibleItems = [],
  hasOverflow = false,
  hiddenCount = 0,
  totalCount = 0,
}) {
  const { t } = useLocale();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <CategorySectionHeader totalCount={totalCount} />

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
        {visibleItems.map((cat) => (
          <div
            key={cat.id}
            className="sf-cat-card group relative aspect-3/4 overflow-hidden rounded-3xl bg-surface-muted"
          >
            <Link
              href={`/category/${cat.slug}`}
              className="absolute inset-0 z-10"
              aria-label={cat.name}
            />

            {cat.imageUrl ? (
              <Image
                src={cat.imageUrl}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 48vw, 32vw"
                className="object-cover transition-transform duration-600 ease-out group-hover:scale-105"
              />
            ) : (
              <CategoryMonogram name={cat.name} />
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/78 via-black/18 to-transparent"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2.5 p-4 text-start text-white sm:p-6">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                    {cat.parentLabel}
                  </p>
                  <h3 className="mt-0.5 font-heading text-lg font-semibold sm:text-2xl">
                    {cat.name}
                  </h3>
                </div>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>

              {cat.children.length > 0 ? (
                <div className="pointer-events-auto hidden flex-wrap gap-1.5 sm:flex">
                  {cat.children.slice(0, 3).map((sub) => (
                    <Link
                      key={sub.id || sub.slug}
                      href={`/category/${sub.slug}`}
                      className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}

        {hasOverflow ? (
          <Link
            href="/shop"
            className="sf-cat-card group flex aspect-3/4 flex-col justify-between rounded-3xl bg-primary p-6 text-start text-on-primary transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-on-primary/15">
              <LayoutGrid className="size-5" />
            </span>
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.2em] opacity-75">
                +{hiddenCount} {t("categories.moreLabel")}
              </p>
              <h3 className="font-heading text-2xl font-bold">
                {t("categories.seeAll")}
              </h3>
            </div>
          </Link>
        ) : null}
      </div>
    </section>
  );
};