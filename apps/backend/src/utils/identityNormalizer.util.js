const STRICT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

//  Normalize Global Phone Numbers (ITU-T E.164 Format)
export const normalizePhoneE164 = (rawPhone, defaultDialCode = "92") => {
  if (!rawPhone || typeof rawPhone !== "string") return null;

  let digits = rawPhone.replace(/[^\d+]/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) {
    digits = `+${digits.slice(2)}`;
  } else if (
    digits.startsWith("0") &&
    digits.length === 11 &&
    defaultDialCode === "92"
  ) {
    digits = `+92${digits.slice(1)}`;
  } else if (!digits.startsWith("+")) {
    digits = `+${digits}`;
  }

  // ITU-T E.164 allows 7 to 15 digits after '+'
  return /^\+[1-9]\d{6,14}$/.test(digits) ? digits : null;
};

// Normalize Email Addresses (Canonical Form)
export const normalizeEmailCanonical = (rawEmail) => {
  if (!rawEmail || typeof rawEmail !== "string") return null;

  const clean = rawEmail.toLowerCase().trim();
  if (clean.length > 255 || !STRICT_EMAIL_REGEX.test(clean)) return null;

  const [rawLocal, rawDomain] = clean.split("@");
  let local = rawLocal;
  let domain = rawDomain;

  if (domain === "gmail.com" || domain === "googlemail.com") {
    local = local.split("+")[0].replace(/\./g, "");
    domain = "gmail.com";
  }

  return `${local}@${domain}`;
};