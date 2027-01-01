"use client";

import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { Alert, Button, Input } from "@/components/ui";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { ReviewSubmitForm } from "@/components/pdp/reviews/ReviewSubmitForm";
import { TRACKING_REGISTRY } from "./registry";

export function OrderTrackingClient({
  initialOrderNumber = "",
  initialPhone = "",
}) {
  const { store } = useStore();
  const { t } = useLocale();
  const { pushToast } = useToast();

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [phone, setPhone] = useState(initialPhone);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!initialOrderNumber || !initialPhone) return undefined;
    const controller = new AbortController();

    apiRequest(API_ENDPOINTS.ORDERS.TRACK, {
      query: { orderNumber: initialOrderNumber, phone: initialPhone },
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) setTracking(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message || t("tracking.notFoundError"));
        }
      });

    return () => controller.abort();
  }, [initialOrderNumber, initialPhone, t]);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError("");
    if (!orderNumber.trim() || !phone.trim()) {
      setError(t("tracking.notFoundError"));
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest(API_ENDPOINTS.ORDERS.TRACK, {
        query: { orderNumber: orderNumber.trim(), phone: phone.trim() },
      });
      setTracking(data);
      pushToast({ title: "Shipment located", tone: "success", duration: 2200 });
    } catch (err) {
      const msg = err.message || t("tracking.notFoundError");
      setTracking(null);
      setError(msg);
      pushToast({ title: msg, tone: "error" });
    } finally {
      setLoading(false);
    }
  };

  const ActiveTracker =
    TRACKING_REGISTRY[store.ui.layouts.trackingStyle] ||
    TRACKING_REGISTRY.minimal_card;

  const statusVal = String(
    tracking?.order_status || tracking?.orderStatus || "",
  ).toLowerCase();
  const isDelivered = statusVal === "delivered";
  const firstProductId = tracking?.items?.[0]?.productId || "";

  return (
    <section className="mx-auto w-full max-w-2xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
          {t("tracking.eyebrow")}
        </p>
        <h1 className="sf-heading-1 font-semibold text-ink">
          {t("tracking.title")}
        </h1>
        <p className="mx-auto max-w-md text-sm text-ink-muted">
          {t("tracking.subtitle")}
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="sf-surface grid gap-4 rounded-3xl border border-border-subtle p-5 sm:grid-cols-2 sm:p-6"
      >
        <Input
          label={t("tracking.orderNumberLabel")}
          placeholder={t("tracking.orderNumberPlaceholder")}
          forceLtr
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
        />
        <Input
          label={t("tracking.phoneLabel")}
          placeholder={t("tracking.phonePlaceholder")}
          forceLtr
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <div className="sm:col-span-2">
          <Button type="submit" loading={loading} className="w-full">
            <Search className="size-4" />
            <span>
              {loading ? t("tracking.lookingUp") : t("tracking.lookupCta")}
            </span>
          </Button>
        </div>
      </form>

      {error ? <Alert tone="accent">{error}</Alert> : null}

      {tracking ? (
        <div className="space-y-6">
          <ActiveTracker tracking={tracking} />

          {/* Dynamic State Morphing: DELIVERED -> Verified Buyer Review Form */}
          {isDelivered && firstProductId ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-2xl bg-primary-soft px-4 py-3 text-start text-xs font-semibold text-primary">
                <Sparkles className="size-4 shrink-0" />
                <div>
                  <p>{t("tracking.deliveredMorphTitle")}</p>
                  <p className="font-normal opacity-85">
                    {t("tracking.deliveredMorphSub")}
                  </p>
                </div>
              </div>
              <ReviewSubmitForm productId={firstProductId} />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};