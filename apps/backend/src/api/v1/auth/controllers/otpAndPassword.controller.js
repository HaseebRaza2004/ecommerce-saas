import { sendResponse } from "../../../../utils/responseHandler.js";
import { extractClientIp } from "../../../../utils/ip.util.js";
import { verifyTurnstileToken } from "../../../../core/security/turnstile.service.js";
import { issueOtpService } from "../../../../core/security/otpVault.service.js";
import { sendTransactionalEmail } from "../../../../core/email/emailDispatcher.service.js";
import { buildOtpEmailTemplate } from "../../../../core/email/otpTemplates.util.js";
import { whatsappProvider } from "../providers/whatsapp.provider.js";
import {
  validateSendEmailOtp,
  validateForgotPassword,
  validateResetPassword,
} from "../validators/passwordReset.validator.js";
import { validateWhatsappOtpRequest } from "../validators/omniAuth.validator.js";
import {
  requestPasswordResetService,
  confirmPasswordResetService,
} from "../services/passwordReset.service.js";

// Send 6-Digit Email OTP (Protected by Turnstile + Cooldown + Daily Cap)
export const sendEmailOtp = async (req, res, next) => {
  try {
    const { email, purpose, turnstileToken } = validateSendEmailOtp(req.body);
    await verifyTurnstileToken(turnstileToken, extractClientIp(req));

    const scopeKey =
      purpose === "signup_customer"
        ? `email:signup_customer:${req.merchantId}:${email}`
        : `email:${purpose}:${email}`;

    const { otpCode, expiresInSeconds } = await issueOtpService(scopeKey);
    const tpl = buildOtpEmailTemplate({ purpose, otpCode });
    await sendTransactionalEmail({ to: email, ...tpl });

    return sendResponse(res, 200, "Email verification OTP sent.", {
      email,
      expires_in_seconds: expiresInSeconds,
      dev_otp_preview:
        process.env.NODE_ENV !== "production" ? otpCode : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// Send 6-Digit WhatsApp OTP (Protected by Turnstile + Cooldown + Daily Cap)
export const sendWhatsappOtp = async (req, res, next) => {
  try {
    await verifyTurnstileToken(req.body?.turnstileToken, extractClientIp(req));
    const { phone, actorType } = validateWhatsappOtpRequest(req.body);
    const result = await whatsappProvider.sendOtp({
      phone,
      actorType,
      merchantId:
        actorType === "customer" ? req.merchantId || "store" : "console",
    });
    return sendResponse(res, 200, "WhatsApp verification OTP sent.", result);
  } catch (error) {
    next(error);
  }
};

//  Request Password Reset (Send 6-Digit Email OTP)
export const forgotPassword = async (req, res, next) => {
  try {
    const { email, target, turnstileToken } = validateForgotPassword(req.body);
    await verifyTurnstileToken(turnstileToken, extractClientIp(req));
    const result = await requestPasswordResetService({
      email,
      target,
      merchantId: target === "customer" ? req.merchantId : null,
    });
    return sendResponse(
      res,
      200,
      "If an account exists for this email, a 6-digit reset code has been sent.",
      result,
    );
  } catch (error) {
    next(error);
  }
};

//  Reset Password using the One-Time Email OTP
export const resetPassword = async (req, res, next) => {
  try {
    const clean = validateResetPassword(req.body);
    const result = await confirmPasswordResetService({
      ...clean,
      merchantId: clean.target === "customer" ? req.merchantId : null,
    });
    return sendResponse(
      res,
      200,
      "Password reset successfully. Please log in again.",
      result,
    );
  } catch (error) {
    next(error);
  }
};