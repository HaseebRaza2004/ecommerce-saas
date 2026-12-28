"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

const TILT_CLASSES = [
  "md:-rotate-3 md:translate-y-4 hover:rotate-0 hover:-translate-y-1.5",
  "md:z-10 md:-translate-y-2 hover:-translate-y-4",
  "md:rotate-3 md:translate-y-4 hover:rotate-0 hover:-translate-y-1.5",
];

export function CenteredTrifoldHero({ data }) {
  const { t } = useLocale();

  return (
    <section
      aria-label={t("hero.regionLabel")}
      className="relative mx-auto w-full max-w-360 px-3 pt-4 pb-8 sm:px-6"
    >
      <div className="sf-surface sf-border-beam relative overflow-hidden rounded-3xl border px-5 pt-12 pb-10 sm:px-10 sm:pt-16 lg:px-16">
        {/* Breathing Token Ambient Glow */}
        <div
          aria-hidden="true"
          className="sf-aura-breathe pointer-events-none absolute -top-24 inset-s-1/2 h-72 w-[min(46rem,90vw)] -translate-x-1/2 rounded-full blur-3xl rtl:translate-x-1/2"
          style={{
            backgroundImage:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 34%, transparent), color-mix(in srgb, var(--primary) 22%, transparent) 60%, transparent 78%)",
          }}
        />

        {/* Centered Editorial Headline Stack */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <span className="sf-reveal-up inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
            <span className="size-1.5 rounded-full bg-accent" />
            {data.eyebrow}
          </span>

          <h1 className="sf-heading-1 sf-reveal-up sf-reveal-d1 mt-5 font-semibold text-ink">
            <span>{data.headlineLead} </span>
            <span className="sf-accent-text">{data.headlineAccent}</span>
          </h1>

          <p className="sf-reveal-up sf-reveal-d2 mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {data.subtitle}
          </p>

          {/* Dual CTAs + Verified Social Proof Avatars */}
          <div className="sf-reveal-up sf-reveal-d2 mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href={data.primaryCtaHref}
              className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2 bg-primary px-7 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
            >
              <span>{data.primaryCtaLabel}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>

            <Link
              href={data.secondaryCtaHref}
              className="sf-btn sf-surface inline-flex h-12 items-center gap-2 border px-6 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-border-strong"
            >
              <ShieldCheck className="size-4 text-accent" />
              <span>{data.secondaryCtaLabel}</span>
            </Link>
          </div>

          {/* Overlapping Verified Buyer Avatar Proof */}
          <div className="sf-reveal-up sf-reveal-d3 mt-6 inline-flex items-center gap-3 rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1.5">
            <div className="flex -space-x-2 rtl:space-x-reverse">
              {data.socialProofAvatars.map((avatar, idx) => (
                <div
                  key={idx}
                  className="relative size-7 overflow-hidden rounded-full border-2 border-surface bg-secondary"
                >
                  <Image
                    src={avatar}
                    alt="Verified buyer"
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <span className="text-xs font-medium text-ink tabular-nums">
              {data.socialProofCount}
            </span>
          </div>
        </div>

        {/* 3 Tilted Floating Editorial Cards */}
        <div className="relative z-10 mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-3 sm:gap-6 lg:mt-14">
          {data.trifoldCards.map((card, idx) => (
            <Link
              key={card.id}
              href={card.href}
              className={`group relative block aspect-3/4 overflow-hidden rounded-2xl border border-border-strong bg-surface-muted transition-transform duration-400 ease-out ${TILT_CLASSES[idx] || ""}`}
            >
              <Image
                src={card.imageUrl}
                alt={card.title}
                fill
                priority={idx === 1}
                fetchPriority={idx === 1 ? "high" : undefined}
                sizes="(max-width: 640px) 92vw, 30vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-start text-white">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                    {card.tag}
                  </span>
                  <p className="mt-0.5 font-heading text-base font-semibold">
                    {card.title}
                  </p>
                </div>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition-transform group-hover:scale-110">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};