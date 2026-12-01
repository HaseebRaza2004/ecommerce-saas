import { API } from "@/config/apiEndpoints";
import { apiRequest, PROXY_PREFIX } from "@/lib/apiClient";

export const authService = {
  getProviders: (signal) =>
    apiRequest(API.AUTH.PROVIDERS, { method: "GET", signal }),

  getOAuthStartUrl: (provider) =>
    `${PROXY_PREFIX}${API.AUTH.OAUTH_START(provider)}`,

  exchangeOAuthCode: (code) =>
    apiRequest(API.AUTH.OAUTH_EXCHANGE, { method: "POST", body: { code } }),

  sendEmailOtp: ({ email, turnstileToken }) =>
    apiRequest(API.AUTH.SEND_EMAIL_OTP, {
      method: "POST",
      body: {
        email: email.trim(),
        ...(turnstileToken ? { turnstileToken } : {}),
      },
    }),

  sendWhatsappOtp: ({ phone, turnstileToken }) =>
    apiRequest(API.AUTH.SEND_WHATSAPP_OTP, {
      method: "POST",
      body: {
        phone: phone.trim(),
        ...(turnstileToken ? { turnstileToken } : {}),
      },
    }),

  registerMerchant: ({
    storeName,
    domainUrl,
    email,
    phone,
    password,
    emailOtp,
  }) =>
    apiRequest(API.AUTH.REGISTER, {
      method: "POST",
      body: {
        storeName: storeName.trim(),
        domainUrl: domainUrl.trim().toLowerCase(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        emailOtp: emailOtp.trim(),
      },
    }),

  login: ({ identifier, password, merchantId }) =>
    apiRequest(API.AUTH.LOGIN, {
      method: "POST",
      body: {
        identifier: identifier.trim(),
        password,
        ...(merchantId ? { merchantId } : {}),
      },
    }),

  selectStore: ({ selectionToken, merchantId }) =>
    apiRequest(API.AUTH.SELECT_STORE, {
      method: "POST",
      body: { selectionToken, merchantId },
    }),

  omniLogin: (payload) =>
    apiRequest(API.AUTH.OMNI_LOGIN, { method: "POST", body: payload }),

  forgotPassword: ({ email, turnstileToken }) =>
    apiRequest(API.AUTH.FORGOT_PASSWORD, {
      method: "POST",
      body: {
        email: email.trim(),
        ...(turnstileToken ? { turnstileToken } : {}),
      },
    }),

  resetPassword: ({ email, otpCode, newPassword }) =>
    apiRequest(API.AUTH.RESET_PASSWORD, {
      method: "POST",
      body: { email: email.trim(), otpCode: otpCode.trim(), newPassword },
    }),

  getMe: (signal) => apiRequest(API.AUTH.ME, { method: "GET", signal }),
  getSessions: (signal) =>
    apiRequest(API.AUTH.SESSIONS, { method: "GET", signal }),
  logout: () => apiRequest(API.AUTH.LOGOUT, { method: "POST", body: {} }),
  logoutAll: () =>
    apiRequest(API.AUTH.LOGOUT_ALL, { method: "POST", body: {} }),
};