"use client";

import { useLocale } from "@/context/LocaleContext";

export function CountdownPillRow({ countdown, compact = false }) {
  const { t } = useLocale();
  const units = [
    { val: countdown.days, lbl: t("nav.days") },
    { val: countdown.hours, lbl: t("nav.hours") },
    { val: countdown.minutes, lbl: t("nav.minutes") },
    { val: countdown.seconds, lbl: t("nav.seconds") },
  ];

  return (
    <div
      aria-label={t("flashSale.endsIn")}
      className="inline-flex items-center gap-1.5 tabular-nums sm:gap-2"
    >
      {units.map((u) => (
        <div
          key={u.lbl}
          className={`flex flex-col items-center justify-center rounded-2xl bg-ink text-surface ${
            compact
              ? "min-w-11 px-2 py-1.5"
              : "min-w-13 px-2.5 py-2 sm:min-w-15"
          }`}
        >
          <span
            className={`font-heading font-bold leading-none ${
              compact ? "text-sm" : "text-base sm:text-xl"
            }`}
          >
            {u.val}
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.16em] opacity-65">
            {u.lbl}
          </span>
        </div>
      ))}
    </div>
  );
};