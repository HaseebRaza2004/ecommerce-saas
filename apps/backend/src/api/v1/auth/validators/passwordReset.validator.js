import { AppError } from "../../../../core/errors/AppError.js";
import { normalizeEmailCanonical } from "../../../../utils/identityNormalizer.util.js";

const VALID_PURPOSES = new Set([
  "signup_console",
  "signup_customer",
  "password_reset",
]);

export const validateSendEmailOtp = (body) => {
  const email = normalizeEmailCanonical(body?.email);
  const purpose = VALID_PURPOSES.has(body?.purpose)
    ? body.purpose
    : "signup_console";
  if (!email) throw new AppError("Please provide a valid email address.", 400);

  return { email, purpose, turnstileToken: body?.turnstileToken || null };
};

export const validateForgotPassword = (body) => {
  const email = normalizeEmailCanonical(body?.email);
  if (!email) throw new AppError("Please provide a valid email address.", 400);
  const target = body?.target === "customer" ? "customer" : "console";
  return { email, target, turnstileToken: body?.turnstileToken || null };
};

export const validateResetPassword = (body) => {
  const email = normalizeEmailCanonical(body?.email);
  const otpCode = String(body?.otpCode || "").trim();
  const newPassword =
    typeof body?.newPassword === "string" ? body.newPassword : "";
  const target = body?.target === "customer" ? "customer" : "console";

  if (!email || !/^\d{6}$/.test(otpCode)) {
    throw new AppError(
      "Valid email and 6-digit one-time reset code are required.",
      400,
    );
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    throw new AppError(
      "New password must be between 8 and 128 characters.",
      400,
    );
  }
  return { email, otpCode, newPassword, target };
};