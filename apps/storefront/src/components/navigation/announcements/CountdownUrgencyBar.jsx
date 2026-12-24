"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useIsClient } from "@/hooks/useIsClient";

function computeRemaining(targetMs, nowMs) {
  const diff = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  return {
    days: String(Math.floor(diff / 86400)).padStart(2, "0"),
    hours: String(Math.floor((diff % 86400) / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((diff % 3600) / 60)).padStart(2, "0"),
    seconds: String(diff % 60).padStart(2, "0"),
  };
}

export function CountdownUrgencyBar({
  text,
  endsAt,
  ctaLabel,
  ctaHref = "/shop",
  onDismiss,
}) {
  const { t } = useLocale();
  const isClient = useIsClient();
  const [fallbackTarget] = useState(() => Date.now() + 14 * 3600 * 1000);
  const [now, setNow] = useState(() => Date.now());

  const targetMs = endsAt ? new Date(endsAt).getTime() : fallbackTarget;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = isClient
    ? computeRemaining(targetMs, now)
    : { days: "--", hours: "--", minutes: "--", seconds: "--" };

  const blocks = [
    { val: time.days, lbl: t("nav.days") },
    { val: time.hours, lbl: t("nav.hours") },
    { val: time.minutes, lbl: t("nav.minutes") },
    { val: time.seconds, lbl: t("nav.seconds") },
  ];

  return (
    <div className="border-b border-border-strong bg-ink text-surface">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2 sm:px-6 max-w-7xl">
        <p className="min-w-0 flex-1 truncate text-start text-xs font-medium sm:text-[13px]">
          {text}
        </p>

        <div className="flex items-center gap-1.5 tabular-nums">
          {blocks.map((b) => (
            <div
              key={b.lbl}
              className="flex min-w-10 flex-col items-center rounded-ui border border-surface/15 bg-surface/10 px-1.5 py-0.5 leading-none"
            >
              <span className="text-xs font-semibold">{b.val}</span>
              <span className="mt-0.5 text-[9px] uppercase tracking-wider opacity-70">
                {b.lbl}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={ctaHref}
            className="sf-sheen-btn inline-flex items-center gap-1 rounded-ui bg-accent px-3 py-1.5 text-[11px] font-semibold text-on-accent"
          >
            <span>{ctaLabel || t("nav.shopNow")}</span>
            <ArrowRight className="size-3 rtl:rotate-180" />
          </Link>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t("common.close")}
            className="p-1 text-surface/70 hover:text-surface cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};