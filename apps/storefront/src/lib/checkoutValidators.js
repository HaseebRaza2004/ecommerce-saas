const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function hasOnlyRealVariantUuids(items = []) {
  return (
    items.length > 0 && items.every((i) => UUID_REGEX.test(String(i.variantId)))
  );
}

export function validateContactAndAddress(
  form,
  { requiresPhysical = true } = {},
) {
  const errors = {};

  if (!form.customerName || form.customerName.trim().length < 2) {
    errors.customerName = "checkout.errName";
  }
  if (!EMAIL_REGEX.test(String(form.customerEmail || "").trim())) {
    errors.customerEmail = "checkout.errEmail";
  }
  if (!PHONE_REGEX.test(String(form.customerPhone || "").trim())) {
    errors.customerPhone = "checkout.errPhone";
  }
  if (
    form.customerAltPhone &&
    !PHONE_REGEX.test(String(form.customerAltPhone).trim())
  ) {
    errors.customerAltPhone = "checkout.errPhone";
  }

  if (requiresPhysical) {
    if (!form.city || form.city.trim().length < 2) {
      errors.city = "checkout.errAddress";
    }
    if (!form.streetAddress || form.streetAddress.trim().length < 5) {
      errors.streetAddress = "checkout.errAddress";
    }
  }

  return errors;
}

export function validatePaymentStep(form) {
  const errors = {};
  if (!form.paymentCategory) {
    errors.paymentCategory = "checkout.errPaymentMethod";
  }
  if (
    form.paymentCategory === "instant_bank_qr" &&
    (!form.bankTransactionId || form.bankTransactionId.trim().length < 5)
  ) {
    errors.bankTransactionId = "checkout.errTid";
  }
  return errors;
}

export function deriveOrderProgressIndex(status = "") {
  const s = String(status).toLowerCase();
  if (s === "delivered") return 3;
  if (s === "shipped" || s === "out_for_delivery" || s === "in_transit")
    return 2;
  if (s === "processing" || s === "packing" || s === "paid") return 1;
  return 0;
};