"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function ArchitecturalEditorialHero({ data }) {
  const { t } = useLocale();

  return (
    <section
      aria-label={t("hero.regionLabel")}
      className="mx-auto w-full max-w-360 px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <div className="relative min-h-140 w-full overflow-hidden rounded-2xl border border-border-subtle sm:min-h-160 lg:min-h-175">
        <Image
          src={data.mainImageUrl}
          alt={`${data.headlineLead} ${data.headlineAccent}`}
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 768px) 100vw, 1440px"
          className="sf-ken-burns object-cover"
        />

        {/* Adaptive directional contrast scrim — guarantees AA legibility on any photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/82 via-black/48 to-black/15 rtl:bg-linear-to-l"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-black/20"
        />

        <div className="relative z-10 flex min-h-140 flex-col justify-between p-6 text-start text-white sm:min-h-160 sm:p-12 lg:min-h-175 lg:p-16">
          {/* Top Eyebrow Pill */}
          <div className="sf-reveal-up flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-md">
              <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
              {data.eyebrow}
            </span>
          </div>

          {/* Monumental Narrative Core */}
          <div className="my-auto max-w-2xl space-y-6 py-10">
            <h1 className="sf-heading-1 sf-reveal-up font-semibold text-white">
              <span className="block">{data.headlineLead}</span>
              <span className="sf-accent-text block pb-1">
                {data.headlineAccent}
              </span>
            </h1>

            <p className="sf-reveal-up sf-reveal-d1 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              {data.subtitle}
            </p>

            <div className="sf-reveal-up sf-reveal-d2 flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={data.primaryCtaHref}
                className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2.5 bg-primary px-7 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
              >
                <span>{data.primaryCtaLabel}</span>
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>

              <Link
                href={data.secondaryCtaHref}
                className="sf-btn inline-flex h-12 items-center gap-2 border border-white/30 bg-white/10 px-6 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <Play className="size-3.5 fill-current rtl:rotate-180" />
                <span>{data.secondaryCtaLabel}</span>
              </Link>
            </div>
          </div>

          {/* Bottom Hairline Metric Strip (Scandi Architectural Signature) */}
          <div className="sf-reveal-up sf-reveal-d3 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-6">
            <dl className="grid grid-cols-3 gap-6 sm:gap-12">
              {data.metrics.map((m) => (
                <div
                  key={m.label}
                  className="border-s border-white/30 ps-3.5 sm:ps-4"
                >
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-white/65">
                    {m.label}
                  </dt>
                  <dd className="mt-1 font-heading text-xl font-semibold text-white tabular-nums sm:text-2xl">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="hidden rounded-full border border-white/20 bg-black/35 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/85 backdrop-blur-md md:block">
              {t("hero.verifiedPin")}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};