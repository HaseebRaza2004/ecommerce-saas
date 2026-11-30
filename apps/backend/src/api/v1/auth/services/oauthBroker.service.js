import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { redisClient } from "../../../../config/redis.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { getAuthProvider } from "../providers/providerRegistry.js";

const { merchants } = schema;

const base64UrlSha256 = (str) =>
  crypto.createHash("sha256").update(str).digest("base64url");

/// 🔁 0. Resolve Return Origin (Console or Storefront Domain)
const resolveVerifiedReturnOrigin = async ({ target, domain }) => {
  if (target === "console") {
    return (process.env.ADMIN_CONSOLE_URL || "http://localhost:3000").replace(
      /\/$/,
      "",
    );
  }

  const cleanDomain = String(domain || "")
    .toLowerCase()
    .trim();
  if (!cleanDomain)
    throw new AppError("Store domain is required for storefront OAuth.", 400);

  const rows = await db
    .select({
      id: merchants.id,
      domainUrl: merchants.domainUrl,
      status: merchants.status,
    })
    .from(merchants)
    .where(eq(merchants.domainUrl, cleanDomain))
    .limit(1);

  if (!rows[0] || rows[0].status === "suspended") {
    throw new AppError("Store domain is not authorized or suspended.", 403);
  }

  const protocol = cleanDomain.startsWith("localhost") ? "http" : "https";
  return {
    origin: `${protocol}://${rows[0].domainUrl}`,
    merchantId: rows[0].id,
  };
};

/// 🔁 1. Start OAuth Broker (Generates State, Nonce, PKCE, and Callback URL)
export const startOAuthBrokerService = async ({
  providerId,
  target = "console",
  domain = null,
}) => {
  const provider = getAuthProvider(providerId);
  if (provider.type !== "oauth_oidc" || !provider.isEnabled()) {
    throw new AppError(`OAuth provider '${providerId}' is not active.`, 503);
  }

  const resolved = await resolveVerifiedReturnOrigin({ target, domain });
  const returnOrigin =
    typeof resolved === "string" ? resolved : resolved.origin;
  const merchantId = typeof resolved === "string" ? null : resolved.merchantId;

  const state = crypto.randomBytes(24).toString("hex");
  const nonce = crypto.randomBytes(16).toString("hex");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = base64UrlSha256(codeVerifier);

  const backendBase = (
    process.env.BACKEND_PUBLIC_URL || "http://localhost:5000"
  ).replace(/\/$/, "");
  const callbackUrl = `${backendBase}/api/v1/auth/oauth/${provider.id}/callback`;

  await redisClient.set(
    `oauth:state:${state}`,
    JSON.stringify({
      providerId: provider.id,
      target,
      merchantId,
      returnOrigin,
      codeVerifier,
      nonce,
      callbackUrl,
    }),
    "EX",
    300,
  );

  return provider.buildAuthUrl({ state, codeChallenge, nonce, callbackUrl });
};

/// 🔁 2. Handle OAuth Callback (Verifies State, Exchanges Code for ID Token, Verifies ID Token, Issues Single-Use Exchange Code)
export const handleOAuthCallbackService = async ({
  providerId,
  state,
  code,
  idToken,
  userJson,
}) => {
  if (!state) throw new AppError("Missing OAuth state parameter.", 400);

  const stateKey = `oauth:state:${state}`;
  const rawState = await redisClient.get(stateKey);
  if (!rawState) throw new AppError("OAuth session expired or tampered.", 401);

  await redisClient.del(stateKey); // Burn state immediately (CSRF protection)
  const session = JSON.parse(rawState);

  if (session.providerId !== providerId) {
    throw new AppError("OAuth provider mismatch.", 403);
  }

  const provider = getAuthProvider(providerId);
  const finalIdToken =
    idToken ||
    (await provider.exchangeCode({
      code,
      codeVerifier: session.codeVerifier,
      callbackUrl: session.callbackUrl,
    }));

  const parsedUser =
    userJson && typeof userJson === "string" ? JSON.parse(userJson) : null;
  const verifiedIdentity = await provider.verifyIdToken(
    finalIdToken,
    session.nonce,
    parsedUser,
  );

  const exchangeCode = crypto.randomBytes(32).toString("hex");
  await redisClient.set(
    `oauth:exch:${exchangeCode}`,
    JSON.stringify({
      provider: provider.id,
      target: session.target,
      merchantId: session.merchantId,
      identity: verifiedIdentity,
    }),
    "EX",
    30,
  );

  return `${session.returnOrigin}/auth/callback?code=${exchangeCode}`;
};

/// 🔁 3. Consume Exchange Code (Single-Use, 30-Second TTL)
export const consumeOAuthExchangeCode = async (exchangeCode) => {
  if (
    !exchangeCode ||
    typeof exchangeCode !== "string" ||
    exchangeCode.length < 32
  ) {
    throw new AppError("Invalid or missing OAuth exchange code.", 400);
  }
  const key = `oauth:exch:${exchangeCode}`;
  const raw = await redisClient.get(key);
  if (!raw)
    throw new AppError("OAuth exchange code expired or already used.", 401);

  await redisClient.del(key);
  return JSON.parse(raw);
};