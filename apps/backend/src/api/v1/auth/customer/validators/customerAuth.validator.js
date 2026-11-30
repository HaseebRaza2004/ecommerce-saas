import { AppError } from "../../../../../core/errors/AppError.js";
import {
  normalizeEmailCanonical,
  normalizePhoneE164,
} from "../../../../../utils/identityNormalizer.util.js";

const cleanStr = (val, max = 150) =>
  typeof val === "string"
    ? val
        .replace(/[<>'"`;(){}]/g, "")
        .trim()
        .slice(0, max)
    : "";

/**
 * 🛡️ Validate Customer Registration (Requires BOTH Email & Global Phone + 6-Digit Email OTP)
 */
export const validateCustomerRegister = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid registration payload.", 400);
  }

  const name = cleanStr(body.name, 150);
  const email = normalizeEmailCanonical(body.email);
  const phone = normalizePhoneE164(body.phone);
  const password = typeof body.password === "string" ? body.password : "";
  const emailOtp = String(body.emailOtp || "").trim();

  if (name.length < 2)
    throw new AppError("Full name must be at least 2 characters.", 400);
  if (!email) throw new AppError("A valid email address is required.", 400);
  if (!phone)
    throw new AppError("A valid international phone number is required.", 400);
  if (password.length < 8 || password.length > 128) {
    throw new AppError("Password must be between 8 and 128 characters.", 400);
  }
  if (!/^\d{6}$/.test(emailOtp)) {
    throw new AppError(
      "A valid 6-digit email verification OTP (emailOtp) is required.",
      400,
    );
  }

  return { name, email, phone, password, emailOtp };
};

/**
 * 🔐 Validate Customer Login (Accepts Email OR Global Phone + Password)
 */
export const validateCustomerLogin = (body) => {
  if (!body || typeof body !== "object") {
    throw new AppError("Invalid login payload.", 400);
  }

  const rawId = String(
    body.identifier || body.phoneOrEmail || body.email || body.phone || "",
  ).trim();
  const password = typeof body.password === "string" ? body.password : "";

  if (!rawId || password.length < 6 || password.length > 128) {
    throw new AppError("Email/Phone and password are required.", 400);
  }

  const isEmail = rawId.includes("@");
  const email = isEmail ? normalizeEmailCanonical(rawId) : null;
  const phone = !isEmail ? normalizePhoneE164(rawId) : null;

  if (!email && !phone) {
    throw new AppError(
      "Please enter a valid email address or phone number.",
      400,
    );
  }

  return { email, phone, identifier: email || phone, password };
};