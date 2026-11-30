import { AppError } from "../../../../../core/errors/AppError.js";
import {
  normalizePhoneE164,
  normalizeEmailCanonical,
} from "../../../../../utils/identityNormalizer.util.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cleanStr = (val, max = 150) =>
  typeof val === "string"
    ? val
        .replace(/[<>'"`;(){}]/g, "")
        .trim()
        .slice(0, max)
    : "";

export const validateWhatsappOtpRequest = (body) => {
  const phone = normalizePhoneE164(body?.phone);
  if (!phone) {
    throw new AppError(
      "Please provide a valid international phone number (e.g., +923001234567).",
      400,
    );
  }
  return { phone };
};

export const validateOmniAuthInput = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid authentication payload.", 400);
  }

  const provider = cleanStr(body.provider, 40).toLowerCase();
  if (!provider)
    throw new AppError("Authentication provider is required.", 400);

  const email = body.email ? normalizeEmailCanonical(body.email) : null;
  const phone = body.phone ? normalizePhoneE164(body.phone) : null;
  const oauthToken = body.oauthToken ? String(body.oauthToken).trim() : null;

  if (!email && !phone && !oauthToken) {
    throw new AppError(
      "A valid email, phone number, or OAuth token is required.",
      400,
    );
  }

  return {
    provider,
    email,
    phone,
    name: cleanStr(body.name, 150) || "Verified User",
    password: typeof body.password === "string" ? body.password : null,
    otpCode: body.otpCode ? cleanStr(String(body.otpCode), 10) : null,
    oauthToken,
    storeName: body.storeName ? cleanStr(body.storeName, 150) : null,
    domainUrl: body.domainUrl
      ? cleanStr(body.domainUrl, 255).toLowerCase()
      : null,
    merchantId:
      typeof body.merchantId === "string" && UUID_REGEX.test(body.merchantId)
        ? body.merchantId
        : null,
  };
};