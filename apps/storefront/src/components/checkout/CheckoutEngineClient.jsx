"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Alert, Button, EmptyState } from "@/components/ui";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import {
  hasOnlyRealVariantUuids,
  validateContactAndAddress,
  validatePaymentStep,
} from "@/lib/checkoutValidators";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useToast } from "@/context/ToastContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useCartPricing } from "@/hooks/useCartPricing";
import { useCheckoutOptions } from "@/hooks/useCheckoutOptions";
import { useCartStore } from "@/store/useCartStore";
import { LockdownCheckoutHeader } from "./shared/LockdownCheckoutHeader";
import { CHECKOUT_REGISTRY, ORDER_SUCCESS_REGISTRY } from "./registry";

export function CheckoutEngineClient() {
  const { store } = useStore();
  const { t } = useLocale();
  const { displayCurrency, exchangeRate } = useCurrency();
  const { pushToast } = useToast();
  const isClient = useIsClient();

  const rawItems = useCartStore((s) => s.items);
  const promoCode = useCartStore((s) => s.promoCode);
  const storedDest = useCartStore((s) => s.shippingDestination);
  const setShippingDestination = useCartStore((s) => s.setShippingDestination);
  const clearCart = useCartStore((s) => s.clearCart);

  const items = isClient ? rawItems : [];
  const [receipt, setReceipt] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const idempotencyRef = useRef({ sig: "", key: "" });

  const [form, setForm] = useState(() => ({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAltPhone: "",
    country: storedDest.country || "PK",
    city: storedDest.city || "Karachi",
    postalCode: "",
    streetAddress: "",
    nearestLandmark: "",
    notes: "",
    paymentCategory: "instant_bank_qr",
    paymentMethod: "Raast_QR",
    bankTransactionId: "",
  }));

  const requiresPhysical = items.some((i) => i.productType !== "digital");
  const pricing = useCartPricing({
    items,
    promoCode,
    destination: { country: form.country, city: form.city },
    enabled: isClient && !receipt && items.length > 0,
  });
  const { loading: loadingPayments, options: paymentOptions } =
    useCheckoutOptions(form.country);

  const handleFieldChange = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Geofence guard: if country leaves PK while COD selected, switch to instant_bank_qr
      if (
        key === "country" &&
        String(value).toUpperCase() !== "PK" &&
        prev.paymentCategory === "cod"
      ) {
        next.paymentCategory = "instant_bank_qr";
        next.paymentMethod = "Raast_QR";
      }
      return next;
    });
    if (key === "country" || key === "city") {
      setShippingDestination({
        country: key === "country" ? value : form.country,
        city: key === "city" ? value : form.city,
      });
    }
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const allErrors = {
      ...validateContactAndAddress(form, { requiresPhysical }),
      ...validatePaymentStep(form),
    };
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      pushToast({
        title: "Please review highlighted fields",
        tone: "warning",
      });
      return;
    }

    if (!hasOnlyRealVariantUuids(items)) {
      const msg = t("checkout.demoBlockNote");
      setSubmitError(msg);
      pushToast({ title: msg, tone: "error" });
      return;
    }

    // Reuse identical idempotencyKey for accidental double clicks on same cart
    const sig = `${items.map((i) => `${i.variantId}:${i.quantity}`).join("|")}|${form.paymentCategory}|${form.bankTransactionId}`;
    if (idempotencyRef.current.sig !== sig) {
      idempotencyRef.current = { sig, key: crypto.randomUUID() };
    }

    setSubmitting(true);
    try {
      const order = await apiRequest(API_ENDPOINTS.ORDERS.CHECKOUT, {
        method: "POST",
        body: {
          idempotencyKey: idempotencyRef.current.key,
          paymentCategory: form.paymentCategory,
          paymentMethod: form.paymentMethod,
          ...(form.paymentCategory === "instant_bank_qr"
            ? { bankTransactionId: form.bankTransactionId.trim() }
            : {}),
          ...(promoCode ? { promoCode } : {}),
          customerName: form.customerName.trim(),
          customerEmail: form.customerEmail.trim().toLowerCase(),
          customerPhone: form.customerPhone.trim(),
          ...(form.customerAltPhone.trim()
            ? { customerAltPhone: form.customerAltPhone.trim() }
            : {}),
          shippingAddress: {
            country: form.country,
            city: form.city.trim() || "Digital",
            postalCode: form.postalCode.trim() || "00000",
            streetAddress: form.streetAddress.trim() || "Digital Delivery",
            ...(form.nearestLandmark.trim()
              ? { nearestLandmark: form.nearestLandmark.trim() }
              : {}),
          },
          displayCurrency,
          displayExchangeRate: exchangeRate,
          ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        },
      });

      setReceipt({
        order,
        customer: {
          name: form.customerName.trim(),
          email: form.customerEmail.trim().toLowerCase(),
          phone: form.customerPhone.trim(),
        },
        address: {
          country: form.country,
          city: form.city.trim(),
          streetAddress: form.streetAddress.trim(),
        },
        itemsSnapshot: [...items],
      });
      clearCart();
      pushToast({
        title: t("orderSuccess.confirmedTitle"),
        description: order.order_number,
        tone: "success",
      });
    } catch (err) {
      const msg = err.message || "Checkout could not be completed.";
      setSubmitError(msg);
      pushToast({ title: "Checkout Error", description: msg, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const ActiveCheckout =
    CHECKOUT_REGISTRY[store.ui.layouts.checkoutStyle] ||
    CHECKOUT_REGISTRY.split_view;
  const ActiveSuccess =
    ORDER_SUCCESS_REGISTRY[store.ui.layouts.orderSuccessStyle] ||
    ORDER_SUCCESS_REGISTRY.paper_receipt;

  return (
    <div className="flex min-h-dvh flex-col">
      <LockdownCheckoutHeader />
      <main className="flex-1">
        {store.geo.catalogueOnly ? (
          <div className="mx-auto max-w-xl px-4 py-16">
            <Alert tone="info">{t("storeState.catalogueNotice")}</Alert>
          </div>
        ) : receipt ? (
          <ActiveSuccess receipt={receipt} />
        ) : !items.length ? (
          <div className="mx-auto max-w-xl px-4 py-20">
            <EmptyState
              icon={ShoppingBag}
              title={t("checkout.emptyTitle")}
              description={t("checkout.emptyBody")}
              action={
                <Link href="/shop">
                  <Button size="sm">{t("cart.continueShopping")}</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <ActiveCheckout
            items={items}
            form={form}
            errors={errors}
            requiresPhysical={requiresPhysical}
            pricing={pricing}
            paymentOptions={paymentOptions}
            loadingPayments={loadingPayments}
            submitting={submitting}
            submitError={submitError}
            onChange={handleFieldChange}
            onSetErrors={setErrors}
            onSubmit={handleSubmit}
          />
        )}
      </main>
    </div>
  );
};