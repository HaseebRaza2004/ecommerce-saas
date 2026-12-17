"use client";

import { useEffect, useState } from "react";
import { MessageSquareReply, ShieldCheck, Star, Trash2 } from "lucide-react";
import { reviewsService } from "@/services/orders.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Card } from "@/components/ui/Card";
import { Dropdown } from "@/components/ui/Dropdown";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export function ReviewsTab({ products = [] }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const safeProducts = Array.isArray(products) ? products : [];
  const [selectedProductId, setSelectedProductId] = useState(
    safeProducts[0]?.id || "",
  );
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(Boolean(safeProducts[0]?.id));
  const [replyDrafts, setReplyDrafts] = useState({});
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState("");

  const activeId = selectedProductId || safeProducts[0]?.id || "";

  useEffect(() => {
    if (!activeId) return undefined;
    const controller = new AbortController();
    reviewsService
      .getByProduct(activeId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSummary(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [activeId]);

  const handleReply = async (reviewId) => {
    const text = (replyDrafts[reviewId] || "").trim();
    if (text.length < 2) return;
    setBusyId(reviewId);
    try {
      await reviewsService.reply(reviewId, text);
      setSummary((prev) => ({
        ...prev,
        reviews: (prev?.reviews || []).map((r) =>
          r.id === reviewId ? { ...r, merchantReply: text } : r,
        ),
      }));
      setReplyDrafts((p) => ({ ...p, [reviewId]: "" }));
      showToast({
        title: t("revReplyBtn"),
        message: "Official reply published.",
        tone: "success",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await reviewsService.removeUnverified(deleteTarget.id);
      setSummary((prev) => ({
        ...prev,
        reviews: (prev?.reviews || []).filter((r) => r.id !== deleteTarget.id),
      }));
      setDeleteTarget(null);
      showToast({
        title: t("revDeleteSpam"),
        message: "Unverified spam review removed.",
        tone: "warning",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const productOptions = safeProducts.map((p) => ({ value: p.id, label: p.title }));
  const reviews = summary?.reviews || [];

  return (
    <div className="space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Dropdown
            align="start"
            value={activeId}
            onChange={(val) => {
              setLoading(true);
              setSelectedProductId(val);
            }}
            options={productOptions}
            placeholder={t("prodEmpty")}
          />
        </div>
        {summary && (
          <StatusPill tone="brand" dot={false}>
            <Star className="size-3 fill-current" />
            <span className="tabular-nums">
              {Number(summary.average_rating || 0).toFixed(1)} ·{" "}
              {summary.total_reviews || 0} {t("revTabLabel")}
            </span>
          </StatusPill>
        )}
      </div>

      {error && <Alert tone="error" message={error} />}

      <Card padded={false} className="overflow-hidden">
        {!activeId ? (
          <p className="p-8 text-center text-xs text-muted">{t("prodEmpty")}</p>
        ) : loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">{t("revEmpty")}</p>
        ) : (
          <div className="divide-y divide-line/70">
            {reviews.map((rev) => (
              <div key={rev.id} className="space-y-3 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-warning">
                        <Star className="size-3.5 fill-current" /> {rev.rating}
                        /5
                      </span>
                      {rev.isVerifiedPurchase ? (
                        <StatusPill tone="success" dot={false}>
                          <ShieldCheck className="size-3" /> {t("revVerified")}
                        </StatusPill>
                      ) : (
                        <StatusPill tone="warning">
                          {t("revUnverified")}
                        </StatusPill>
                      )}
                    </div>
                    <p className="text-sm text-ink">{rev.comment}</p>
                  </div>

                  {!rev.isVerifiedPurchase && (
                    <Button
                      variant="plain"
                      size="iconSm"
                      onClick={() => setDeleteTarget(rev)}
                      aria-label={t("revDeleteSpam")}
                      className="shrink-0 hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>

                {rev.merchantReply ? (
                  <div className="rounded-xl border border-brand/20 bg-brand-soft/50 p-3 text-xs text-ink">
                    <span className="font-semibold text-brand">
                      {t("revOfficialReply")}:{" "}
                    </span>
                    {rev.merchantReply}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Textarea
                        rows={2}
                        placeholder={t("revReplyPlaceholder")}
                        value={replyDrafts[rev.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((p) => ({
                            ...p,
                            [rev.id]: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={busyId === rev.id}
                      onClick={() => handleReply(rev.id)}
                      className="rounded-full"
                    >
                      <MessageSquareReply className="size-3.5" />
                      <span>{t("revReplyBtn")}</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("revDeleteTitle")}
        description={t("revDeleteDesc")}
        confirmLabel={t("revDeleteSpam")}
        cancelLabel={t("cancel")}
        loading={Boolean(busyId)}
      />
    </div>
  );
};