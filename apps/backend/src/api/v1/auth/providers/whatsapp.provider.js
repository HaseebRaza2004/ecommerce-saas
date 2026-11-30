import { AppError } from "../../../../core/errors/AppError.js";
import {
  issueOtpService,
  verifyAndBurnOtpService,
} from "../../../../core/security/otpVault.service.js";

const buildScopeKey = (actorType, phone, merchantId = "console") =>
  `wa:${actorType}:${merchantId}:${phone}`;

export const whatsappProvider = {
  id: "whatsapp_otp",
  type: "otp",
  isEnabled: () => true,

  //  Send OTP via WhatsApp Cloud API or Dev Preview
  async sendOtp({ phone, actorType, merchantId = "console" }) {
    const scopeKey = buildScopeKey(actorType, phone, merchantId);
    const { otpCode, expiresInSeconds } = await issueOtpService(scopeKey);

    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const apiVersion = process.env.WHATSAPP_API_VERSION || "v26.0";
    const templateName =
      process.env.WHATSAPP_AUTH_TEMPLATE_NAME || "auth_login_otp";
    const templateLang = process.env.WHATSAPP_AUTH_TEMPLATE_LANG || "en_US";

    if (phoneNumberId && accessToken) {
      const recipientDigits = phone.replace(/^\+/, "");
      const res = await fetch(
        `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            recipient_type: "individual",
            to: recipientDigits,
            type: "template",
            template: {
              name: templateName,
              language: { code: templateLang },
              components: [
                { type: "body", parameters: [{ type: "text", text: otpCode }] },
                {
                  type: "button",
                  sub_type: "url",
                  index: "0",
                  parameters: [{ type: "text", text: otpCode }],
                },
              ],
            },
          }),
        },
      );

      if (!res.ok) {
        throw new AppError(
          "Failed to dispatch WhatsApp verification code.",
          502,
        );
      }
      return {
        phone,
        expires_in_seconds: expiresInSeconds,
        delivery: "whatsapp_cloud_api",
      };
    }

    if (process.env.NODE_ENV === "production") {
      throw new AppError(
        "WhatsApp Cloud API credentials are not configured.",
        503,
      );
    }

    return {
      phone,
      expires_in_seconds: expiresInSeconds,
      delivery: "dev_preview",
      dev_otp_preview: otpCode,
    };
  },

  async verifyOtp({ phone, actorType, otpCode, merchantId = "console" }) {
    const scopeKey = buildScopeKey(actorType, phone, merchantId);
    await verifyAndBurnOtpService(scopeKey, otpCode);
    return { phone, email: null, name: "Verified User" };
  },
};