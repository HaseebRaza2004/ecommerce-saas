import { AppError } from "../../../../core/errors/AppError.js";
import { googleProvider } from "./google.provider.js";
import { appleProvider } from "./apple.provider.js";
import { whatsappProvider } from "./whatsapp.provider.js";
import { wechatProvider } from "./wechat.provider.js";

// Registry of all supported authentication providers
const PROVIDERS = {
  google: googleProvider,
  apple: appleProvider,
  apple_cloud: appleProvider, // Backward-compatible alias
  whatsapp_otp: whatsappProvider,
  wechat: wechatProvider,
};

export const getAuthProvider = (providerName) => {
  const key = String(providerName || "")
    .toLowerCase()
    .trim();
  const provider = PROVIDERS[key];
  if (!provider) {
    throw new AppError(`Unsupported authentication provider '${key}'.`, 400);
  }
  return provider;
};

export const listAuthProvidersMeta = () => [
  { id: "email_password", type: "credentials", enabled: true },
  { id: "google", type: "oauth_oidc", enabled: googleProvider.isEnabled() },
  { id: "apple", type: "oauth_oidc", enabled: appleProvider.isEnabled() },
  { id: "whatsapp_otp", type: "otp", enabled: whatsappProvider.isEnabled() },
  {
    id: "wechat",
    type: "oauth_oidc",
    region: "CN",
    enabled: wechatProvider.isEnabled(),
  },
];