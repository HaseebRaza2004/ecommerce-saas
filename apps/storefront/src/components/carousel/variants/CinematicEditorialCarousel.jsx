"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { useCarouselController } from "@/hooks/useCarouselController";
import { PriceDisplay } from "@/components/ui";
import { SlideMedia } from "../shared/SlideMedia";
import { CarouselControls } from "../shared/CarouselControls";

const INTERVAL_MS = 6200;

export function CinematicEditorialCarousel({
  slides = [],
  isPrimaryHero = true,
}) {
  const { t, isRtl } = useLocale();
  const { store } = useStore();
  const ctrl = useCarouselController({
    count: slides.length,
    intervalMs: INTERVAL_MS,
    isRtl,
    motionPreset: store.ui.globalStyles.motionPreset,
  });

  const active = slides[ctrl.activeIndex] || slides[0];
  if (!active) return null;

  const HeadingTag = isPrimaryHero && ctrl.activeIndex === 0 ? "h1" : "h2";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("carousel.regionLabel")}
      tabIndex={0}
      {...ctrl.bindContainer}
      className="relative mx-auto w-full max-w-360 px-3 pt-3 sm:px-6 sm:pt-4 focus:outline-none"
    >
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-2xl border border-border-subtle sm:aspect-16/10 lg:aspect-21/9">
        {slides.map((slide, idx) => {
          const isCurrent = idx === ctrl.activeIndex;
          return (
            <div
              key={slide.id}
              inert={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? "z-10 opacity-100" : "z-0 opacity-0"
              }`}
            >
              <SlideMedia
                src={slide.imageUrl}
                alt={slide.title}
                index={idx}
                isPrimaryHero={isPrimaryHero}
                active={isCurrent}
                sizes="(max-width: 768px) 100vw, 1440px"
              />
            </div>
          );
        })}

        <div className="relative z-20 flex size-full flex-col justify-between p-5 sm:p-10 lg:p-14">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-accent" />
              {active.eyebrow}
            </span>

            {active.meta ? (
              <span className="hidden rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[11px] tracking-wider text-white/80 backdrop-blur-md sm:inline-block">
                {active.meta}
              </span>
            ) : null}
          </div>

          <div className="space-y-6">
            <div
              key={active.id}
              className="max-w-2xl space-y-3 text-start text-white"
            >
              <div className="overflow-hidden">
                <HeadingTag className="sf-heading-1 sf-reveal-up font-semibold text-white">
                  {active.title}
                </HeadingTag>
              </div>

              {active.subtitle ? (
                <p className="sf-reveal-up sf-reveal-d1 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                  {active.subtitle}
                </p>
              ) : null}

              <div className="sf-reveal-up sf-reveal-d2 flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={active.ctaHref || "/shop"}
                  className="sf-btn sf-sheen-btn inline-flex h-11 items-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-[0.16em] text-on-primary transition-transform active:scale-[0.98]"
                >
                  <span>{active.ctaLabel || t("carousel.explore")}</span>
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </Link>

                {active.price ? (
                  <div className="rounded-ui border border-white/20 bg-black/35 px-3.5 py-2 backdrop-blur-md [&_span]:text-white">
                    <PriceDisplay
                      price={active.price}
                      compareAtPrice={active.compareAtPrice}
                      size="sm"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-full border border-white/18 bg-black/35 px-4 py-2 backdrop-blur-xl">
              <CarouselControls
                count={slides.length}
                activeIndex={ctrl.activeIndex}
                paused={ctrl.paused}
                userPaused={ctrl.userPaused}
                intervalMs={INTERVAL_MS}
                onPrev={ctrl.prev}
                onNext={ctrl.next}
                onGoTo={ctrl.goTo}
                onTogglePause={ctrl.togglePause}
                tone="dark"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};