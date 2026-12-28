"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Truck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function BentoAtelierHero({ data }) {
  const { t } = useLocale();
  const primaryMetric = data.metrics[0];

  return (
    <section
      aria-label={t("hero.regionLabel")}
      className="mx-auto w-full max-w-360 px-3 pt-4 pb-6 sm:px-6"
    >
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Cell 1: Main Visual + Narrative Stage (7 Cols) */}
        <div className="relative flex min-h-120 flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle p-6 text-start text-white sm:min-h-145 sm:p-10 lg:col-span-7">
          <Image
            src={data.mainImageUrl}
            alt={data.headlineLead}
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="sf-ken-burns object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/82 via-black/35 to-black/15"
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md">
              <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
              {data.eyebrow}
            </span>
          </div>

          <div className="relative z-10 max-w-xl space-y-4">
            <h1 className="sf-heading-1 sf-reveal-up font-semibold text-white">
              {data.headlineLead}{" "}
              <span className="sf-accent-text">{data.headlineAccent}</span>
            </h1>
            <p className="sf-reveal-up sf-reveal-d1 text-sm text-white/80 sm:text-base">
              {data.subtitle}
            </p>
            <div className="sf-reveal-up sf-reveal-d2 pt-2">
              <Link
                href={data.primaryCtaHref}
                className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2 bg-primary px-7 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
              >
                <span>{data.primaryCtaLabel}</span>
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 5-Col Architectural Bento Stack */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-rows-[1fr_auto]">
          {/* Cell 2: Tall Secondary Editorial Frame */}
          <Link
            href={data.trifoldCards[1]?.href || "/shop"}
            className="group relative min-h-65 overflow-hidden rounded-2xl border border-border-subtle sm:col-span-2"
          >
            <Image
              src={data.portraitImageUrl}
              alt={data.trifoldCards[1]?.title || data.storeName}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-start text-white">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                  {t("hero.liveDrop")}
                </span>
                <p className="mt-1 font-heading text-lg font-semibold">
                  {data.trifoldCards[1]?.title}
                </p>
              </div>
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/30 backdrop-blur-md transition-transform group-hover:scale-110">
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </span>
            </div>
          </Link>

          {/* Cell 3: Border-Beam Offer / Metric Cell */}
          <div className="sf-surface sf-border-beam flex flex-col justify-between gap-4 rounded-2xl border p-5 text-start">
            <div className="flex items-center justify-between text-accent">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                {data.offerBadgeLabel}
              </span>
              <Truck className="size-4" strokeWidth={1.7} />
            </div>
            <div>
              <p className="font-heading text-3xl font-bold text-ink tabular-nums">
                {data.offerBadgeValue}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t("hero.fastDispatch")}
              </p>
            </div>
          </div>

          {/* Cell 4: Trust & Verified Fulfillment Cell */}
          <div className="sf-surface-muted flex flex-col justify-between gap-4 rounded-2xl border p-5 text-start">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                {primaryMetric?.label}
              </span>
              <ShieldCheck className="size-4 text-primary" strokeWidth={1.7} />
            </div>
            <div>
              <p className="font-heading text-3xl font-bold text-ink tabular-nums">
                {primaryMetric?.value}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t("hero.verifiedPin")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};