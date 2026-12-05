import { AppError } from "../../../../core/errors/AppError.js";
import { googleProvider } from "./google.provider.js";
import { appleProvider } from "./apple.provider.js";
import { whatsappProvider } from "./whatsapp.provider.js";
import { wechatProvider } from "./wechat.provider.js";

const PROVIDERS = {
  google: googleProvider,
  apple: appleProvider,
  apple_cloud: appleProvider,
  whatsapp_otp: whatsappProvider,
  wechat: wechatProvider,
};

const FLAG_PREFIX = {
  google: "GOOGLE_AUTH_ENABLED",
  apple: "APPLE_AUTH_ENABLED",
  whatsapp_otp: "WHATSAPP_AUTH_ENABLED",
  wechat: "WECHAT_AUTH_ENABLED",
};

// Evaluate Global + Surface-Specific Feature Flag (e.g., CONSOLE_GOOGLE_AUTH_ENABLED)
export const isProviderEnabledForTarget = (provider, target = "console") => {
  if (!provider || !provider.isEnabled()) return false;

  const baseFlag = FLAG_PREFIX[provider.id];
  if (!baseFlag) return false;

  const surfacePrefix = target === "storefront" ? "STOREFRONT" : "CONSOLE";
  const surfaceVal = process.env[`${surfacePrefix}_${baseFlag}`];

  // If a surface-specific flag is explicitly set, honor it; otherwise inherit global flag
  if (surfaceVal !== undefined && surfaceVal !== "") {
    return surfaceVal.toLowerCase() === "true";
  }
  return true;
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

// a helper function to assert that a provider is enabled for a given target (console or storefront)
export const assertProviderEnabled = (providerName, target = "console") => {
  const provider = getAuthProvider(providerName);
  if (!isProviderEnabledForTarget(provider, target)) {
    throw new AppError(
      `Authentication via '${provider.id}' is currently disabled for ${target}.`,
      403,
    );
  }
  return provider;
};

export const listAuthProvidersMeta = (target = "console") => [
  { id: "email_password", type: "credentials", enabled: true },
  {
    id: "google",
    type: "oauth_oidc",
    enabled: isProviderEnabledForTarget(googleProvider, target),
  },
  {
    id: "apple",
    type: "oauth_oidc",
    enabled: isProviderEnabledForTarget(appleProvider, target),
  },
  {
    id: "whatsapp_otp",
    type: "otp",
    enabled: isProviderEnabledForTarget(whatsappProvider, target),
  },
  {
    id: "wechat",
    type: "oauth_oidc",
    region: "CN",
    enabled: isProviderEnabledForTarget(wechatProvider, target),
  },
];