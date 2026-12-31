"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function CategoryBannerHeader({
  title,
  subtitle = "",
  imageUrl = "",
  itemCount = 0,
  breadcrumbs = [],
  subCategories = [],
}) {
  const { t } = useLocale();
  const hasBanner =
    typeof imageUrl === "string" &&
    imageUrl.startsWith("http") &&
    !/\.svg(?:\?|$)/i.test(imageUrl);

  const crumbNav = (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs"
    >
      {breadcrumbs.map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        return (
          <span key={crumb.href} className="inline-flex items-center gap-1.5">
            {idx > 0 ? (
              <ChevronRight className="size-3.5 opacity-55 rtl:rotate-180" />
            ) : null}
            {isLast ? (
              <span className="font-medium opacity-95">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="opacity-70 hover:opacity-100">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-5 pb-4 sm:px-6">
      {hasBanner ? (
        <div className="relative flex min-h-60 flex-col justify-between overflow-hidden rounded-3xl p-6 text-start text-white sm:min-h-75 sm:p-10">
          <Image
            src={imageUrl}
            alt={title}
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, 1280px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/80 via-black/48 to-black/18 rtl:bg-linear-to-l"
          />

          <div className="relative z-10">{crumbNav}</div>

          <div className="relative z-10 mt-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="sf-heading-1 font-semibold text-white">{title}</h1>
              {subtitle ? (
                <p className="max-w-xl text-sm text-white/80">{subtitle}</p>
              ) : null}
            </div>
            <span className="rounded-full border border-white/25 bg-black/35 px-4 py-1.5 text-xs font-semibold tabular-nums backdrop-blur-md">
              {itemCount} {t("plp.itemsCount")}
            </span>
          </div>
        </div>
      ) : (
        <div className="sf-surface-muted rounded-3xl p-6 text-start sm:p-9">
          <div className="text-ink-muted">{crumbNav}</div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="sf-heading-1 font-semibold text-ink">{title}</h1>
              {subtitle ? (
                <p className="max-w-xl text-sm text-ink-muted">{subtitle}</p>
              ) : null}
            </div>
            <span className="rounded-full bg-surface px-4 py-1.5 text-xs font-semibold text-ink tabular-nums">
              {itemCount} {t("plp.itemsCount")}
            </span>
          </div>
        </div>
      )}

      {subCategories.length > 0 ? (
        <div className="sf-no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted me-1">
            {t("plp.subCollections")}:
          </span>
          {subCategories.map((sub) => (
            <Link
              key={sub.id || sub.slug}
              href={`/category/${sub.slug}`}
              className="shrink-0 rounded-full bg-surface-muted px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-primary hover:text-on-primary"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
};