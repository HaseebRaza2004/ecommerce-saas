"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { CountdownPillRow } from "../shared/CountdownPillRow";
import { FlashDealCard } from "../shared/FlashDealCard";

export function KineticDealRail({ deals = [], countdown }) {
  const { t, isRtl } = useLocale();
  const railRef = useRef(null);

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({
      left: 320 * (isRtl ? -dir : dir),
      behavior: "smooth",
    });
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="sf-surface-muted sf-border-beam relative overflow-hidden rounded-4xl p-5 sm:p-8 lg:p-10">
        {/* Ambient Accent Glow */}
        <div
          aria-hidden="true"
          className="sf-aura-breathe pointer-events-none absolute -inset-e-20 -top-24 size-72 rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 28%, transparent), transparent 70%)",
          }}
        />

        {/* Header Row */}
        <div className="relative z-10 mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="space-y-2 text-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
              {t("flashSale.badge")}
            </span>
            <h2 className="sf-heading-2 font-semibold text-ink">
              {t("flashSale.title")}
            </h2>
            <p className="max-w-md text-xs text-ink-muted sm:text-sm">
              {t("flashSale.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CountdownPillRow countdown={countdown} />

            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label={t("carousel.prev")}
                className="sf-surface inline-flex size-10 items-center justify-center rounded-full text-ink transition-transform active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="size-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label={t("carousel.next")}
                className="sf-surface inline-flex size-10 items-center justify-center rounded-full text-ink transition-transform active:scale-95 cursor-pointer"
              >
                <ArrowRight className="size-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>

        {/* Snap-Scroll Deal Rail */}
        <div
          ref={railRef}
          className="sf-no-scrollbar relative z-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {deals.slice(0, 6).map((deal) => (
            <FlashDealCard
              key={deal.product.id}
              deal={deal}
              className="w-67.5 shrink-0 snap-start sm:w-73.75"
            />
          ))}
        </div>

        <div className="relative z-10 mt-6 flex justify-end">
          <Link
            href="/shop?sale=true"
            className="sf-btn sf-sheen-btn inline-flex h-10 items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.14em] text-on-primary"
          >
            <span>{t("flashSale.viewDeals")}</span>
            <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
};