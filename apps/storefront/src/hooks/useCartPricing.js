"use client";

import { useEffect, useMemo, useState } from "react";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useCartPricing({
  items = [],
  promoCode = "",
  destination = { country: "PK", city: "Karachi" },
  enabled = true,
}) {
  const [serverState, setServerState] = useState({
    key: "",
    quote: null,
    shipping: null,
    promoError: "",
    shippingError: "",
  });

  const allRealUuids = useMemo(
    () =>
      items.length > 0 &&
      items.every((i) => UUID_REGEX.test(String(i.variantId))),
    [items],
  );

  const localSummary = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * item.quantity,
      0,
    );
    const totalWeightGrams = items.reduce(
      (sum, item) => sum + Number(item.weightGrams || 500) * item.quantity,
      0,
    );
    return {
      subtotal,
      discountTotal: 0,
      grandTotal: subtotal,
      totalWeightGrams,
      appliedPromo: null,
    };
  }, [items]);

  const requestKey = useMemo(() => {
    if (!enabled || !items.length || !allRealUuids) return "";
    const sig = items.map((i) => `${i.variantId}:${i.quantity}`).join("|");
    return `${sig}::${promoCode}::${destination.country}:${destination.city}`;
  }, [
    enabled,
    items,
    allRealUuids,
    promoCode,
    destination.country,
    destination.city,
  ]);

  useEffect(() => {
    if (!requestKey) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let quote = null;
      let promoError = "";
      let shipping = null;
      let shippingError = "";

      const payloadItems = items.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
      }));

      try {
        quote = await apiRequest(API_ENDPOINTS.CART.QUOTE, {
          method: "POST",
          body: {
            ...(promoCode ? { promoCode } : {}),
            items: payloadItems,
          },
          signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (promoCode) {
          promoError = err.message || "Promo code is not valid.";
          try {
            quote = await apiRequest(API_ENDPOINTS.CART.QUOTE, {
              method: "POST",
              body: { items: payloadItems },
              signal: controller.signal,
            });
          } catch {}
        }
      }

      if (controller.signal.aborted) return;

      const weightGrams = Number(
        quote?.total_weight_grams ?? localSummary.totalWeightGrams,
      );
      const cartSubtotal = Number(quote?.grand_total ?? localSummary.subtotal);

      try {
        shipping = await apiRequest(
          API_ENDPOINTS.LOGISTICS.CALCULATE_SHIPPING,
          {
            method: "POST",
            body: {
              country: destination.country || "PK",
              city: destination.city || "Karachi",
              totalWeightGrams: Math.max(100, weightGrams),
              cartSubtotal,
            },
            signal: controller.signal,
          },
        );
      } catch (err) {
        if (controller.signal.aborted) return;
        shippingError = err.message || "";
      }

      if (!controller.signal.aborted) {
        setServerState({
          key: requestKey,
          quote,
          shipping,
          promoError,
          shippingError,
        });
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    requestKey,
    items,
    promoCode,
    destination.country,
    destination.city,
    localSummary.subtotal,
    localSummary.totalWeightGrams,
  ]);

  const isSynced = Boolean(requestKey) && serverState.key === requestKey;
  const loading = Boolean(requestKey) && !isSynced;

  const quoteData = isSynced ? serverState.quote : null;
  const shippingData = isSynced ? serverState.shipping : null;

  const subtotal = Number(quoteData?.subtotal ?? localSummary.subtotal);
  const discountTotal = Number(quoteData?.discount_total ?? 0);
  const itemsGrandTotal = Number(
    quoteData?.grand_total ?? subtotal - discountTotal,
  );
  const shippingTotal = shippingData
    ? Number(shippingData.shipping_total || 0)
    : 0;
  const finalTotal = itemsGrandTotal + shippingTotal;

  return {
    loading,
    isServerVerified: Boolean(quoteData),
    subtotal,
    discountTotal,
    shippingTotal,
    finalTotal,
    appliedPromo: quoteData?.applied_promo || null,
    promoError: isSynced ? serverState.promoError : "",
    shippingData,
    shippingError: isSynced ? serverState.shippingError : "",
    isFreeShipping: Boolean(shippingData?.is_free_shipping),
    freeShippingRemaining: Number(shippingData?.free_shipping_remaining || 0),
  };
};