import { AppError } from "../../../../../core/errors/AppError.js";
import {
  normalizeEmailCanonical,
  normalizePhoneE164,
} from "../../../../../utils/identityNormalizer.util.js";

const DOMAIN_REGEX =
  /^(?!localhost|127\.|10\.|192\.168\.|169\.254\.)([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/;

export const stripXss = (str) => str.replace(/[<>'"`;(){}]/g, "").trim();

/**
 * 🛡️ Validate Merchant Registration (Requires BOTH Email & Global Phone + 6-Digit Email OTP)
 */
export const validateRegisterInput = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Malformed request payload.", 400);
  }

  const { storeName, domainUrl, email, phone, password, emailOtp } = body;
  const cleanEmail = normalizeEmailCanonical(email);
  const cleanPhone = normalizePhoneE164(phone);

  if (!cleanEmail)
    throw new AppError("Please provide a valid email address.", 400);
  if (!cleanPhone)
    throw new AppError(
      "Please provide a valid international phone number.",
      400,
    );
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    throw new AppError("Password must be between 8 and 128 characters.", 400);
  }
  if (!/^\d{6}$/.test(String(emailOtp || "").trim())) {
    throw new AppError(
      "A valid 6-digit email verification OTP (emailOtp) is required.",
      400,
    );
  }

  const cleanStoreName =
    typeof storeName === "string" ? stripXss(storeName) : "";
  if (cleanStoreName.length < 2 || cleanStoreName.length > 150) {
    throw new AppError("Store name must be between 2 and 150 characters.", 400);
  }

  const cleanDomain =
    typeof domainUrl === "string" ? domainUrl.toLowerCase().trim() : "";
  if (!DOMAIN_REGEX.test(cleanDomain) || cleanDomain.length > 255) {
    throw new AppError("Invalid or restricted domain URL format.", 400);
  }

  return {
    storeName: cleanStoreName,
    domainUrl: cleanDomain,
    email: cleanEmail,
    phone: cleanPhone,
    password,
    emailOtp: String(emailOtp).trim(),
  };
};