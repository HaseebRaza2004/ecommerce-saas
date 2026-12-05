import { sendResponse } from "../../../../utils/responseHandler.js";
import { extractClientIp } from "../../../../utils/ip.util.js";
import { verifyTurnstileToken } from "../../../../core/security/turnstile.service.js";
import { issueOtpService, rollbackOtpIssueService } from "../../../../core/security/otpVault.service.js";
import { sendTransactionalEmail } from "../../../../core/email/emailDispatcher.service.js";
import { buildOtpEmailTemplate } from "../../../../core/email/otpTemplates.util.js";
import { whatsappProvider } from "../providers/whatsapp.provider.js";
import {
  validateSendEmailOtp,
  validateForgotPassword,
  validateResetPassword,
} from "./validators/passwordReset.validator.js";
import { validateWhatsappOtpRequest } from "../omniauth/validators/omniAuth.validator.js";
import {
  requestPasswordResetService,
  confirmPasswordResetService,
} from "./services/passwordReset.service.js";
import { assertProviderEnabled } from "../providers/providerRegistry.js";

const createEmailOtpHandler = (target) => async (req, res, next) => {
  try {
    const { email, turnstileToken } = validateSendEmailOtp(req.body);
    await verifyTurnstileToken(turnstileToken, extractClientIp(req));

    const purpose =
      target === "customer" ? "signup_customer" : "signup_console";
    const scopeKey =
      target === "customer"
        ? `email:signup_customer:${req.merchantId}:${email}`
        : `email:signup_console:${email}`;

    const { otpCode, expiresInSeconds } = await issueOtpService(scopeKey);
    await sendTransactionalEmail({
      to: email,
      ...buildOtpEmailTemplate({ purpose, otpCode }),
    });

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

const createWhatsappOtpHandler = (actorType) => async (req, res, next) => {
  try {
    const target = actorType === "customer" ? "storefront" : "console";
    assertProviderEnabled("whatsapp_otp", target);
    await verifyTurnstileToken(req.body?.turnstileToken, extractClientIp(req));
    const { phone } = validateWhatsappOtpRequest(req.body);
    const result = await whatsappProvider.sendOtp({
      phone,
      actorType,
      merchantId: actorType === "customer" ? req.merchantId : "console",
    });
    return sendResponse(res, 200, "WhatsApp verification OTP sent.", result);
  } catch (error) {
    next(error);
  }
};

const createForgotHandler = (target) => async (req, res, next) => {
  try {
    const { email, turnstileToken } = validateForgotPassword(req.body);
    await verifyTurnstileToken(turnstileToken, extractClientIp(req));
    const result = await requestPasswordResetService({
      email,
      target,
      merchantId: target === "customer" ? req.merchantId : null,
    });
    return sendResponse(
      res,
      200,
      "If an account exists, a 6-digit reset code has been sent.",
      result,
    );
  } catch (error) {
    next(error);
  }
};

const createResetHandler = (target) => async (req, res, next) => {
  try {
    const clean = validateResetPassword(req.body);
    const result = await confirmPasswordResetService({
      ...clean,
      target,
      merchantId: target === "customer" ? req.merchantId : null,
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

export const sendConsoleEmailOtp = createEmailOtpHandler("console");
export const sendCustomerEmailOtp = createEmailOtpHandler("customer");
export const sendConsoleWhatsappOtp = createWhatsappOtpHandler("merchant");
export const sendCustomerWhatsappOtp = createWhatsappOtpHandler("customer");
export const forgotConsolePassword = createForgotHandler("console");
export const forgotCustomerPassword = createForgotHandler("customer");
export const resetConsolePassword = createResetHandler("console");
export const resetCustomerPassword = createResetHandler("customer");