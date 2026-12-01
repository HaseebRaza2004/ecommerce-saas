const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOMAIN_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9-]+)+$/;
const E164_RE = /^\+[1-9][0-9]{7,14}$/;
const OTP_RE = /^[0-9]{6}$/;

export function sanitizeDomain(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
}

export function normalizeE164(raw) {
  return String(raw || "")
    .replace(/[\s()-]/g, "")
    .trim();
}

export function getPasswordStrength(password) {
  const val = String(password || "");
  let score = 0;
  if (val.length >= 8) score += 1;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 1;
  if (/[0-9]/.test(val)) score += 1;
  if (/[^A-Za-z0-9]/.test(val) || val.length >= 12) score += 1;
  const labels = ["Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[Math.max(0, score - 1)] || "Too short" };
}

export function validateLoginForm({ identifier, password }) {
  const errors = {};
  const cleanId = String(identifier || "").trim();
  if (!EMAIL_RE.test(cleanId) && !E164_RE.test(normalizeE164(cleanId))) {
    errors.identifier =
      "Enter a valid email or global phone (e.g., +923001234567).";
  }
  if (String(password || "").length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  return errors;
}

export function validateRegisterStep1(values) {
  const errors = {};
  if (String(values.storeName || "").trim().length < 2) {
    errors.storeName = "Store name must be at least 2 characters.";
  }
  if (!DOMAIN_RE.test(sanitizeDomain(values.domainUrl))) {
    errors.domainUrl = "Use a valid domain like electrohub.pk or shop.com.";
  }
  if (!EMAIL_RE.test(String(values.email || "").trim())) {
    errors.email = "Enter a valid business email address.";
  }
  if (!E164_RE.test(normalizeE164(values.phone))) {
    errors.phone =
      "Use global E.164 format (e.g., +923001234567, +14155552671).";
  }
  const pass = String(values.password || "");
  if (
    pass.length < 8 ||
    pass.length > 128 ||
    getPasswordStrength(pass).score < 2
  ) {
    errors.password =
      "Use 8–128 chars with uppercase, lowercase, and a number.";
  }
  return errors;
}

export function validateOtpCode(code) {
  return OTP_RE.test(String(code || "").trim())
    ? ""
    : "Enter the exact 6-digit verification code.";
}

export function validateEmailOnly(email) {
  return EMAIL_RE.test(String(email || "").trim())
    ? ""
    : "Enter a valid email address.";
}

export function validateWhatsappStep({ phone, otpCode, otpSent }) {
  const errors = {};
  if (!E164_RE.test(normalizeE164(phone))) {
    errors.phone = "Use global E.164 phone format (e.g., +923001234567).";
  }
  if (otpSent) {
    const otpErr = validateOtpCode(otpCode);
    if (otpErr) errors.otpCode = otpErr;
  }
  return errors;
}

export function validatePasswordReset({ email, otpCode, newPassword }) {
  const errors = {};
  const emailErr = validateEmailOnly(email);
  if (emailErr) errors.email = emailErr;
  const otpErr = validateOtpCode(otpCode);
  if (otpErr) errors.otpCode = otpErr;
  const pass = String(newPassword || "");
  if (
    pass.length < 8 ||
    pass.length > 128 ||
    getPasswordStrength(pass).score < 2
  ) {
    errors.newPassword =
      "Use 8–128 chars with uppercase, lowercase, and a number.";
  }
  return errors;
};