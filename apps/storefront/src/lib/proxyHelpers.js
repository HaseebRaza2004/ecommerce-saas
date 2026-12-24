const HOST_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

const COUNTRY_REGEX = /^[A-Z]{2}$/;

const ALLOWED_PROXY_PREFIXES = ["/api/health", "/api/v1/"];

export function getBackendBaseUrl() {
  const env = (process.env.ACTIVE_API_ENV || "dev").toLowerCase();
  const base =
    env === "prod"
      ? process.env.API_PROD_URL
      : process.env.API_DEV_URL || "http://localhost:5000";

  if (!base) {
    throw new Error("Backend API URL is not configured on server.");
  }
  return base.replace(/\/+$/, "");
};

export function normalizeHost(rawHost) {
  if (!rawHost || typeof rawHost !== "string") return "";
  return rawHost.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
};

export function resolveDomainFromHost(rawHost) {
  const cleanHost = normalizeHost(rawHost);
  const devFallback = (process.env.DEV_STORE_DOMAIN || "electrohub.pk")
    .trim()
    .toLowerCase();

  if (
    !cleanHost ||
    cleanHost === "localhost" ||
    cleanHost === "127.0.0.1" ||
    cleanHost.endsWith(".vercel.app")
  ) {
    return devFallback;
  }

  // Local multi-tenant testing: http://shop1.pk.localhost:3001 -> shop1.pk
  if (cleanHost.endsWith(".localhost")) {
    const mapped = cleanHost
      .slice(0, -".localhost".length)
      .replace(/^www\./, "");
    return HOST_REGEX.test(mapped) ? mapped : devFallback;
  }

  const stripped = cleanHost.replace(/^www\./, "");
  return HOST_REGEX.test(stripped) ? stripped : null;
};

export function resolveVisitorCountry(headers) {
  const raw =
    headers.get("cf-ipcountry") ||
    headers.get("x-vercel-ip-country") ||
    headers.get("x-visitor-country") ||
    "PK";
  const normalized = String(raw).trim().toUpperCase();
  return COUNTRY_REGEX.test(normalized) ? normalized : "PK";
};

export function isAllowedProxyPath(pathname) {
  if (!pathname || pathname.includes("..") || pathname.includes("://")) {
    return false;
  }
  return ALLOWED_PROXY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix),
  );
};

export function adaptCookieForLocalHttp(cookieStr, isLocalHttp) {
  if (!isLocalHttp) return cookieStr;
  return cookieStr
    .replace(/;\s*Secure/gi, "")
    .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
};