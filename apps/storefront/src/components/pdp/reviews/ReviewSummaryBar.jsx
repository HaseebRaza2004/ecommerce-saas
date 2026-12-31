"use client";

import { Star } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export function ReviewSummaryBar({
  averageRating = 0,
  totalReviews = 0,
  starBreakdown = {},
}) {
  const { t } = useLocale();
  const stars = [5, 4, 3, 2, 1];

  return (
    <div className="sf-surface-muted grid gap-6 rounded-3xl p-6 sm:grid-cols-[160px_1fr] sm:items-center">
      <div className="space-y-1 text-start sm:text-center">
        <p className="font-heading text-4xl font-bold text-ink tabular-nums">
          {Number(averageRating || 0).toFixed(1)}
        </p>
        <div className="flex items-center gap-0.5 sm:justify-center">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`size-4 ${
                n <= Math.round(averageRating)
                  ? "fill-accent text-accent"
                  : "text-border-strong"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-ink-muted tabular-nums">
          {t("reviews.basedOn")} {totalReviews} {t("reviews.reviewsWord")}
        </p>
      </div>

      <div className="space-y-2">
        {stars.map((star) => {
          const count = Number(starBreakdown[star] || 0);
          const pct =
            totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
          return (
            <div
              key={star}
              className="flex items-center gap-3 text-xs tabular-nums"
            >
              <span className="w-6 text-end font-medium text-ink">{star}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-8 text-ink-muted">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};