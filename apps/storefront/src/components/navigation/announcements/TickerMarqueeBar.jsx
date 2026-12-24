"use client";

import { X } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function TickerMarqueeBar({ text, onDismiss }) {
  const { t } = useLocale();
  const items = Array.from({ length: 6 }, () => text);

  return (
    <div className="relative flex h-10 items-center overflow-hidden border-b border-border-subtle bg-primary text-on-primary">
      <div className="z-10 flex h-full shrink-0 items-center gap-2 bg-primary ps-3 pe-3 sm:ps-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
          <span className="sf-radar-dot relative size-1.5 rounded-full bg-accent text-accent" />
          {t("nav.live")}
        </span>
      </div>

      <div className="sf-marquee-viewport flex-1 overflow-hidden">
        <div className="sf-marquee-track items-center gap-8 text-xs font-medium tracking-wide">
          {items.map((item, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-8">
              <span>{item}</span>
              <span
                className="size-1 rounded-full bg-on-primary/40"
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label={t("common.close")}
        className="z-10 flex h-full shrink-0 items-center bg-primary px-3 text-on-primary/75 transition-opacity hover:text-on-primary cursor-pointer"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
};