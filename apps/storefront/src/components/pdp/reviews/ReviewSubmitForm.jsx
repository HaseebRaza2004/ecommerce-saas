"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Alert, Button, Input, Textarea } from "@/components/ui";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";

const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;

export function ReviewSubmitForm({ productId, isDemo = false, onSubmitted }) {
  const { t } = useLocale();
  const { pushToast } = useToast();

  const [rating, setRating] = useState(5);
  const [customerPhone, setCustomerPhone] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (isDemo) {
      setError(t("reviews.demoNotice"));
      return;
    }

    const phone = customerPhone.trim();
    if (!PHONE_REGEX.test(phone)) {
      setError(t("reviews.phoneError"));
      return;
    }
    if (comment.trim().length < 6) {
      setError(t("reviews.commentError"));
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest(API_ENDPOINTS.REVIEWS.CREATE, {
        method: "POST",
        body: {
          productId,
          rating,
          customerPhone: phone,
          comment: comment.trim(),
          images: [],
        },
      });

      const verified = Boolean(data?.isVerifiedPurchase);
      const msg = verified
        ? t("reviews.successVerified")
        : t("reviews.successPending");
      setSuccessMsg(msg);
      setComment("");
      pushToast({ title: msg });
      onSubmitted?.();
    } catch (err) {
      setError(err.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="sf-surface space-y-4 rounded-3xl border border-border-subtle p-6 text-start"
    >
      <h3 className="sf-heading-3 font-semibold text-ink">
        {t("reviews.writeTitle")}
      </h3>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-ink">
          {t("reviews.ratingLabel")}
        </span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} stars`}
              className="p-1 transition-transform active:scale-90 cursor-pointer"
            >
              <Star
                className={`size-6 ${
                  star <= rating
                    ? "fill-accent text-accent"
                    : "text-border-strong"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <Input
        label={t("reviews.phoneLabel")}
        hint={t("reviews.phoneHint")}
        placeholder="+923001234567"
        forceLtr
        value={customerPhone}
        onChange={(e) => setCustomerPhone(e.target.value)}
      />

      <Textarea
        label={t("reviews.commentLabel")}
        placeholder={t("reviews.commentPlaceholder")}
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error ? <Alert tone="accent">{error}</Alert> : null}
      {successMsg ? <Alert tone="primary">{successMsg}</Alert> : null}

      <Button type="submit" loading={submitting} className="w-full sm:w-auto">
        {submitting ? t("reviews.submitting") : t("reviews.submitCta")}
      </Button>
    </form>
  );
};