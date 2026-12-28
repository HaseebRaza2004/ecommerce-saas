"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function CampaignSpotlightHero({ data }) {
  const { t } = useLocale();

  return (
    <section
      aria-label={t("hero.regionLabel")}
      className="mx-auto w-full max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:pt-8"
    >
      <div className="sf-surface sf-border-beam relative grid items-center gap-10 overflow-hidden rounded-3xl border p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
        {/* Visual Spotlight Stage (6 Cols) */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          {/* Geometric Breathing Backdrop Circle */}
          <div
            aria-hidden="true"
            className="sf-aura-breathe absolute size-[min(22rem,78vw)] rounded-full sm:size-104"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--accent) 28%, var(--secondary)) 0%, color-mix(in srgb, var(--primary) 12%, transparent) 72%)",
            }}
          />

          {/* Orbit Accent Dot */}
          <span
            aria-hidden="true"
            className="sf-float-slow absolute inset-s-4 top-6 size-3.5 rounded-full bg-accent sm:inset-s-8"
          />

          <div className="relative z-10 aspect-4/5 w-full max-w-md overflow-hidden rounded-2xl border border-border-strong bg-surface-muted">
            <Image
              src={data.portraitImageUrl}
              alt={data.headlineAccent}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 92vw, 44vw"
              className="object-cover"
            />
          </div>

          {/* Floating Material Offer Chip */}
          <div className="sf-float-slow sf-surface absolute bottom-4 inset-e-2 z-20 flex items-center gap-2.5 rounded-full border px-4 py-2 text-ink sm:bottom-8 sm:inset-e-4">
            <Sparkles className="size-4 text-accent" />
            <span className="text-xs font-semibold tracking-wide">
              {t("hero.liveDrop")}
            </span>
          </div>
        </div>

        {/* Bold Stacked Retail Typography + Split Offer Ribbon (6 Cols) */}
        <div className="relative z-10 flex flex-col items-start gap-6 text-start lg:col-span-6">
          <span className="sf-reveal-up text-[11px] font-semibold uppercase tracking-[0.26em] text-ink-muted">
            {data.eyebrow}
          </span>

          <h1 className="sf-heading-1 sf-reveal-up sf-reveal-d1 font-bold uppercase tracking-tight text-ink">
            <span className="block">{data.headlineLead}</span>
            <span className="sf-accent-text block italic font-medium normal-case">
              {data.headlineAccent}
            </span>
          </h1>

          <p className="sf-reveal-up sf-reveal-d2 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            {data.subtitle}
          </p>

          {/* Contrasting Split Offer Ribbon (Signature Retail Hook) */}
          <div className="sf-reveal-up sf-reveal-d2 inline-flex overflow-hidden rounded-ui border border-border-strong tabular-nums">
            <span className="flex items-center bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-surface sm:px-5">
              {data.offerBadgeLabel || t("hero.onlineExclusive")}
            </span>
            <span className="flex items-center bg-accent px-4 py-2.5 text-sm font-bold tracking-wider text-on-accent sm:px-5">
              {data.offerBadgeValue}
            </span>
          </div>

          <div className="sf-reveal-up sf-reveal-d3 flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href={data.primaryCtaHref}
              className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2.5 bg-primary px-8 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
            >
              <span className="size-2 rounded-full bg-accent" />
              <span>{data.primaryCtaLabel}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>

            <Link
              href={data.secondaryCtaHref}
              className="sf-btn inline-flex h-12 items-center border border-border-strong px-6 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-surface-muted"
            >
              {data.secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};