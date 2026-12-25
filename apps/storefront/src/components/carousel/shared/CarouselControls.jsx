"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function CarouselControls({
  count,
  activeIndex,
  paused,
  userPaused,
  intervalMs = 6000,
  onPrev,
  onNext,
  onGoTo,
  onTogglePause,
  tone = "dark",
  className = "",
}) {
  const { t } = useLocale();
  if (count <= 1) return null;

  const isDark = tone === "dark";
  const btnCls = isDark
    ? "border-white/25 bg-black/35 text-white hover:bg-black/55 backdrop-blur-md"
    : "sf-surface text-ink hover:border-border-strong";

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(count).padStart(2, "0");

  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <div className="flex flex-1 items-center gap-2">
        {Array.from({ length: count }).map((_, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onGoTo(idx)}
              aria-label={`Slide ${idx + 1}`}
              aria-current={isActive ? "true" : undefined}
              className="group relative flex h-6 flex-1 max-w-18 items-center cursor-pointer"
            >
              <span
                className={`relative block h-[2.5px] w-full overflow-hidden rounded-full ${
                  isDark ? "bg-white/25" : "bg-border-strong"
                }`}
              >
                {isActive ? (
                  <span
                    key={`${activeIndex}-${idx}`}
                    style={{
                      "--sf-slide-duration": `${intervalMs}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                    className={`sf-progress-bar absolute inset-0 block rounded-full ${
                      isDark ? "bg-white" : "bg-primary"
                    }`}
                  />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`me-1 font-mono text-xs font-medium tracking-wider tabular-nums ${
            isDark ? "text-white/85" : "text-ink-muted"
          }`}
        >
          {formattedCurrent}
          <span className="mx-1 opacity-45">/</span>
          {formattedTotal}
        </span>

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={userPaused ? t("carousel.play") : t("carousel.pause")}
          className={`inline-flex size-9 items-center justify-center rounded-full border transition-transform active:scale-95 cursor-pointer ${btnCls}`}
        >
          {userPaused ? (
            <Play className="size-3.5" />
          ) : (
            <Pause className="size-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onPrev}
          aria-label={t("carousel.prev")}
          className={`inline-flex size-9 items-center justify-center rounded-full border transition-transform active:scale-95 cursor-pointer ${btnCls}`}
        >
          <ArrowLeft className="size-4 rtl:rotate-180" />
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label={t("carousel.next")}
          className={`inline-flex size-9 items-center justify-center rounded-full border transition-transform active:scale-95 cursor-pointer ${btnCls}`}
        >
          <ArrowRight className="size-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};