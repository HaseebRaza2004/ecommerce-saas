const SANDBOX_RE = /(test_|sandbox|pk_test|sk_test|demo_)/i;
const IBAN_RE = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;

export function parseCsvUpper(raw) {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

export function parseCsvLower(raw) {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function validateCourierForm(form) {
  if (!form.providerCode) return "Select a courier provider.";
  if (String(form.displayName || "").trim().length < 2) {
    return "Enter a display name for this courier.";
  }
  if (String(form.contactName || "").trim().length < 2) {
    return "Enter warehouse pickup contact name.";
  }
  if (String(form.phone || "").trim().length < 8) {
    return "Enter a valid pickup phone number.";
  }
  if (
    String(form.city || "").trim().length < 2 ||
    String(form.streetAddress || "").trim().length < 4
  ) {
    return "Enter pickup city and complete street address.";
  }
  return "";
}

export function validateZoneForm(form) {
  if (String(form.zoneName || "").trim().length < 2) {
    return "Enter a shipping zone name.";
  }
  if (!form.courierId) return "Select a connected courier for this zone.";
  const countries = parseCsvUpper(form.countriesText);
  if (countries.length === 0) {
    return "Enter at least one ISO country code (e.g., PK, AE) or * for Global.";
  }
  if (
    form.calculationType !== "free_shipping" &&
    Number(form.flatRate || 0) < 0
  ) {
    return "Base / flat shipping rate cannot be negative.";
  }
  return "";
}

export function validatePaymentVault(form) {
  if (form.enableInstantBankQr) {
    const iban = String(form.iban || "")
      .replace(/\s+/g, "")
      .toUpperCase();
    if (!form.bankName.trim() || !form.accountTitle.trim()) {
      return "Bank name and account title are required when Instant Bank QR is enabled.";
    }
    if (iban && !IBAN_RE.test(iban)) {
      return "Enter a valid IBAN format (e.g., PK36MEZN0001234567890102).";
    }
  }

  if (
    form.activeGatewayProvider &&
    (form.publicKey.trim() || form.secretKey.trim())
  ) {
    if (!form.publicKey.trim() || !form.secretKey.trim()) {
      return "Provide both Production Public Key and Secret Key for your payment gateway.";
    }
    if (SANDBOX_RE.test(form.publicKey) || SANDBOX_RE.test(form.secretKey)) {
      return "Sandbox or test keys are blocked in production vault. Enter live production keys.";
    }
  }
  return "";
};