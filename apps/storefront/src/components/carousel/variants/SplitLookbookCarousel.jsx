"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";
import { useCarouselController } from "@/hooks/useCarouselController";
import { PriceDisplay } from "@/components/ui";
import { SlideMedia } from "../shared/SlideMedia";
import { CarouselControls } from "../shared/CarouselControls";

const INTERVAL_MS = 6500;

export function SplitLookbookCarousel({ slides = [], isPrimaryHero = true }) {
  const { t, isRtl } = useLocale();
  const { store } = useStore();
  const ctrl = useCarouselController({
    count: slides.length,
    intervalMs: INTERVAL_MS,
    isRtl,
    motionPreset: store.ui.globalStyles.motionPreset,
  });

  const active = slides[ctrl.activeIndex] || slides[0];
  const nextIndex =
    slides.length > 1 ? (ctrl.activeIndex + 1) % slides.length : 0;
  const nextSlide = slides[nextIndex];
  if (!active) return null;

  const HeadingTag = isPrimaryHero && ctrl.activeIndex === 0 ? "h1" : "h2";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("carousel.regionLabel")}
      tabIndex={0}
      {...ctrl.bindContainer}
      className="mx-auto w-full max-w-7xl px-4 pt-6 pb-4 sm:px-6 lg:pt-8 focus:outline-none"
    >
      <div className="sf-surface sf-border-beam grid overflow-hidden rounded-2xl border lg:grid-cols-12">
        {/* Narrative Stage (5 Cols) */}
        <div className="flex flex-col justify-between gap-8 p-6 text-start sm:p-10 lg:col-span-5 lg:p-12">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              {active.eyebrow}
            </span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              0{ctrl.activeIndex + 1} / 0{slides.length}
            </span>
          </div>

          <div key={active.id} className="space-y-4">
            <div className="overflow-hidden">
              <HeadingTag className="sf-heading-1 sf-reveal-up font-semibold text-ink">
                {active.title}
              </HeadingTag>
            </div>

            {active.subtitle ? (
              <p className="sf-reveal-up sf-reveal-d1 text-sm leading-relaxed text-ink-muted sm:text-base">
                {active.subtitle}
              </p>
            ) : null}

            {active.price ? (
              <div className="sf-reveal-up sf-reveal-d1 pt-1">
                <PriceDisplay
                  price={active.price}
                  compareAtPrice={active.compareAtPrice}
                  size="lg"
                />
              </div>
            ) : null}

            <div className="sf-reveal-up sf-reveal-d2 pt-2">
              <Link
                href={active.ctaHref || "/shop"}
                className="sf-btn sf-sheen-btn inline-flex h-12 items-center gap-2.5 bg-primary px-7 text-xs font-semibold uppercase tracking-[0.18em] text-on-primary transition-transform active:scale-[0.98]"
              >
                <span>{active.ctaLabel || t("carousel.explore")}</span>
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>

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
            tone="light"
            className="border-t border-border-subtle pt-5"
          />
        </div>

        {/* Visual Editorial Stage + Next Peek (7 Cols) */}
        <div className="grid grid-cols-12 gap-2 p-2 sm:gap-3 sm:p-3 lg:col-span-7 lg:border-s lg:border-border-subtle">
          <div className="relative col-span-12 aspect-4/4 overflow-hidden rounded-xl sm:col-span-9 sm:aspect-4/5 lg:aspect-auto lg:min-h-130">
            {slides.map((slide, idx) => {
              const isCurrent = idx === ctrl.activeIndex;
              return (
                <div
                  key={slide.id}
                  inert={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-600 ${
                    isCurrent ? "z-10 opacity-100" : "z-0 opacity-0"
                  }`}
                >
                  <SlideMedia
                    src={slide.imageUrl}
                    alt={slide.title}
                    index={idx}
                    isPrimaryHero={isPrimaryHero}
                    active={isCurrent}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    withScrim={false}
                  />
                </div>
              );
            })}
          </div>

          {slides.length > 1 && nextSlide ? (
            <button
              type="button"
              onClick={ctrl.next}
              aria-label={`${t("carousel.nextUp")}: ${nextSlide.title}`}
              className="group relative hidden overflow-hidden rounded-xl border border-border-subtle text-start sm:col-span-3 sm:flex sm:flex-col cursor-pointer"
            >
              <div className="relative flex-1 w-full">
                <SlideMedia
                  src={nextSlide.imageUrl}
                  alt={nextSlide.title}
                  index={nextIndex}
                  isPrimaryHero={false}
                  active={false}
                  sizes="20vw"
                />
                <div className="absolute inset-x-0 bottom-0 z-10 p-3 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                    {t("carousel.nextUp")}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug transition-transform duration-200 group-hover:-translate-y-0.5">
                    {nextSlide.title}
                  </p>
                </div>
              </div>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
};