"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { useCarouselController } from "@/hooks/useCarouselController";
import { PriceDisplay } from "@/components/ui";
import { SlideMedia } from "../shared/SlideMedia";
import { CarouselControls } from "../shared/CarouselControls";

const INTERVAL_MS = 5800;

export function DepthShowcaseCarousel({ slides = [], isPrimaryHero = true }) {
  const { t, isRtl } = useLocale();
  const { store } = useStore();
  const ctrl = useCarouselController({
    count: slides.length,
    intervalMs: INTERVAL_MS,
    isRtl,
    motionPreset: store.ui.globalStyles.motionPreset,
  });

  const count = slides.length;
  const active = slides[ctrl.activeIndex] || slides[0];
  if (!active) return null;

  const prevIdx = (ctrl.activeIndex - 1 + count) % count;
  const nextIdx = (ctrl.activeIndex + 1) % count;
  const HeadingTag = isPrimaryHero && ctrl.activeIndex === 0 ? "h1" : "h2";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("carousel.regionLabel")}
      tabIndex={0}
      {...ctrl.bindContainer}
      className="mx-auto w-full max-w-360 overflow-hidden px-3 pt-6 pb-4 sm:px-6 focus:outline-none"
    >
      <div className="relative grid items-center gap-4 lg:grid-cols-12">
        {/* Recessed Previous Neighbor (Desktop) */}
        {count > 1 ? (
          <button
            type="button"
            onClick={ctrl.prev}
            aria-label={t("carousel.prev")}
            className="relative hidden aspect-3/4 overflow-hidden rounded-2xl border border-border-subtle opacity-55 transition-[opacity,transform] duration-400 hover:opacity-85 lg:col-span-2 lg:block lg:scale-95 cursor-pointer"
          >
            <SlideMedia
              src={slides[prevIdx].imageUrl}
              alt={slides[prevIdx].title}
              index={prevIdx}
              isPrimaryHero={false}
              sizes="18vw"
            />
          </button>
        ) : null}

        {/* Center Foreground Stage */}
        <div
          className={`relative overflow-hidden rounded-2xl border border-border-strong ${
            count > 1 ? "lg:col-span-8" : "lg:col-span-12"
          }`}
        >
          <div className="relative aspect-4/5 w-full sm:aspect-16/10">
            {slides.map((slide, idx) => {
              const isCurrent = idx === ctrl.activeIndex;
              return (
                <div
                  key={slide.id}
                  inert={!isCurrent}
                  className={`absolute inset-0 transition-[opacity,transform] duration-600 ease-out ${
                    isCurrent
                      ? "z-10 scale-100 opacity-100"
                      : "z-0 scale-105 opacity-0"
                  }`}
                >
                  <SlideMedia
                    src={slide.imageUrl}
                    alt={slide.title}
                    index={idx}
                    isPrimaryHero={isPrimaryHero}
                    active={isCurrent}
                    sizes="(max-width: 1024px) 100vw, 70vw"
                  />
                </div>
              );
            })}

            {/* Floating Material-Adaptive Narrative Dock */}
            <div className="absolute inset-x-3 bottom-3 z-20 sm:inset-x-5 sm:bottom-5">
              <div
                key={active.id}
                className="sf-surface sf-border-beam flex flex-col gap-4 rounded-xl border p-4 text-start sm:flex-row sm:items-end sm:justify-between sm:p-6"
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                    {active.eyebrow}
                  </p>
                  <HeadingTag className="sf-heading-2 sf-reveal-up font-semibold text-ink">
                    {active.title}
                  </HeadingTag>
                  {active.subtitle ? (
                    <p className="sf-reveal-up sf-reveal-d1 line-clamp-2 max-w-xl text-xs text-ink-muted sm:text-sm">
                      {active.subtitle}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  {active.price ? (
                    <PriceDisplay
                      price={active.price}
                      compareAtPrice={active.compareAtPrice}
                      size="md"
                    />
                  ) : null}
                  <Link
                    href={active.ctaHref || "/shop"}
                    className="sf-btn sf-sheen-btn inline-flex h-11 items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-[0.15em] text-on-primary transition-transform active:scale-[0.98]"
                  >
                    <span>{active.ctaLabel || t("carousel.explore")}</span>
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recessed Next Neighbor (Desktop) */}
        {count > 1 ? (
          <button
            type="button"
            onClick={ctrl.next}
            aria-label={t("carousel.next")}
            className="relative hidden aspect-3/4 overflow-hidden rounded-2xl border border-border-subtle opacity-55 transition-[opacity,transform] duration-400 hover:opacity-85 lg:col-span-2 lg:block lg:scale-95 cursor-pointer"
          >
            <SlideMedia
              src={slides[nextIdx].imageUrl}
              alt={slides[nextIdx].title}
              index={nextIdx}
              isPrimaryHero={false}
              sizes="18vw"
            />
          </button>
        ) : null}
      </div>

      <CarouselControls
        count={count}
        activeIndex={ctrl.activeIndex}
        paused={ctrl.paused}
        userPaused={ctrl.userPaused}
        intervalMs={INTERVAL_MS}
        onPrev={ctrl.prev}
        onNext={ctrl.next}
        onGoTo={ctrl.goTo}
        onTogglePause={ctrl.togglePause}
        tone="light"
        className="mx-auto mt-4 max-w-3xl px-2"
      />
    </section>
  );
};