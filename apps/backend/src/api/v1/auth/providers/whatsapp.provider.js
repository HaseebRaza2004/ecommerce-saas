import { AppError } from "../../../../core/errors/AppError.js";
import {
  issueOtpService,
  rollbackOtpIssueService,
  verifyAndBurnOtpService,
} from "../../../../core/security/otpVault.service.js";

const buildScopeKey = (actorType, phone, merchantId = "console") =>
  `wa:${actorType}:${merchantId}:${phone}`;

// Translate Meta Cloud API Error Codes into Exact, Actionable Messages
const formatMetaErrorMessage = (metaError, templateName, templateLang) => {
  const code = metaError?.error?.code;
  const rawMsg =
    metaError?.error?.message || "Unknown WhatsApp Cloud API error";
  const details = metaError?.error?.error_data?.details;

  if (code === 132001) {
    return `WhatsApp template '${templateName}' (${templateLang}) does not exist or is not approved in Meta WhatsApp Manager.`;
  }
  if (code === 131030) {
    return "Recipient phone number is not added to Meta WhatsApp Sandbox allowed test numbers list.";
  }
  if (code === 190) {
    return "WhatsApp Cloud API access token has expired or is invalid. Update WHATSAPP_ACCESS_TOKEN.";
  }
  if (code === 100) {
    return `WhatsApp API parameter error: ${details || rawMsg}`;
  }
  return `WhatsApp delivery failed (${code || "META_ERR"}): ${details || rawMsg}`;
};

export const whatsappProvider = {
  id: "whatsapp_otp",
  type: "otp",
  isEnabled: () => process.env.WHATSAPP_AUTH_ENABLED === "true",

  async sendOtp({ phone, actorType, merchantId = "console" }) {
    if (!this.isEnabled()) {
      throw new AppError("WhatsApp OTP login is currently disabled.", 403);
    }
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
      let res;

      try {
        res = await fetch(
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
                  {
                    type: "body",
                    parameters: [{ type: "text", text: otpCode }],
                  },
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
      } catch (networkErr) {
        await rollbackOtpIssueService(scopeKey);
        throw new AppError(
          `Unable to reach Meta WhatsApp servers: ${networkErr.message}`,
          502,
        );
      }

      if (!res.ok) {
        await rollbackOtpIssueService(scopeKey);
        const metaError = await res.json().catch(() => ({}));
        console.error("[WhatsApp Meta API Error]", {
          status: res.status,
          code: metaError?.error?.code,
          message: metaError?.error?.message,
          details: metaError?.error?.error_data?.details,
        });
        throw new AppError(
          formatMetaErrorMessage(metaError, templateName, templateLang),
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
      await rollbackOtpIssueService(scopeKey);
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
    if (!this.isEnabled()) {
      throw new AppError("WhatsApp OTP login is currently disabled.", 403);
    }
    const scopeKey = buildScopeKey(actorType, phone, merchantId);
    await verifyAndBurnOtpService(scopeKey, otpCode);
    return { phone, email: null, name: "Verified User" };
  },
};