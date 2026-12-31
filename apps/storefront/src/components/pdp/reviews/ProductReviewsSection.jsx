"use client";

import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { useLocale } from "@/context/LocaleContext";
import { ReviewSummaryBar } from "./ReviewSummaryBar";
import { ReviewSubmitForm } from "./ReviewSubmitForm";

export function ProductReviewsSection({
  productId,
  isDemo = false,
  initialReviews = null,
}) {
  const { t } = useLocale();
  const [data, setData] = useState(
    () =>
      initialReviews || {
        total_reviews: 0,
        average_rating: 0,
        star_breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        reviews: [],
      },
  );

  const refreshReviews = async () => {
    if (isDemo) return;
    try {
      const fresh = await apiRequest(
        API_ENDPOINTS.REVIEWS.BY_PRODUCT(productId),
      );
      if (fresh) setData(fresh);
    } catch {}
  };

  const list = Array.isArray(data.reviews) ? data.reviews : [];

  return (
    <section className="space-y-8 border-t border-border-subtle pt-12 text-start">
      <h2 className="sf-heading-2 font-semibold text-ink">
        {t("reviews.title")}
      </h2>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <ReviewSummaryBar
            averageRating={data.average_rating}
            totalReviews={data.total_reviews}
            starBreakdown={data.star_breakdown}
          />
          <ReviewSubmitForm
            productId={productId}
            isDemo={isDemo}
            onSubmitted={refreshReviews}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          {list.length === 0 ? (
            <p className="sf-surface-muted rounded-3xl p-8 text-center text-sm text-ink-muted">
              {t("reviews.noReviews")}
            </p>
          ) : (
            list.map((rev) => (
              <article
                key={rev.id}
                className="sf-surface space-y-3 rounded-3xl border border-border-subtle p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {rev.customerName || "Customer"}
                    </span>
                    {rev.isVerifiedPurchase ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary">
                        <CheckCircle2 className="size-3" />
                        {t("reviews.verifiedBuyer")}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`size-3.5 ${
                          n <= rev.rating
                            ? "fill-accent text-accent"
                            : "text-border-strong"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {rev.comment ? (
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {rev.comment}
                  </p>
                ) : null}

                {rev.merchantReply ? (
                  <div className="rounded-2xl bg-surface-muted p-3.5 text-xs">
                    <p className="font-semibold text-ink">
                      {t("reviews.merchantReply")}
                    </p>
                    <p className="mt-1 text-ink-muted">{rev.merchantReply}</p>
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
};