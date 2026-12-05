import { createRemoteJWKSet, jwtVerify } from "jose";
import { AppError } from "../../../../core/errors/AppError.js";
import { normalizeEmailCanonical } from "../../../../utils/identityNormalizer.util.js";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

export const googleProvider = {
  id: "google",
  type: "oauth_oidc",
  isEnabled: () =>
    process.env.GOOGLE_AUTH_ENABLED === "true" &&
    Boolean(process.env.GOOGLE_CLIENT_ID) &&
    Boolean(process.env.GOOGLE_CLIENT_SECRET),

  buildAuthUrl({ state, codeChallenge, nonce, callbackUrl }) {
    if (!this.isEnabled()) {
      throw new AppError(
        "Google OAuth is currently disabled on this server.",
        403,
      );
    }
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: callbackUrl,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },

  async exchangeCode({ code, codeVerifier, callbackUrl }) {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        code,
        code_verifier: codeVerifier,
        grant_type: "authorization_code",
        redirect_uri: callbackUrl,
      }),
    });
    const tokens = await res.json().catch(() => ({}));
    if (!res.ok || !tokens.id_token) {
      console.error("[Google OAuth Exchange Error]", {
        status: res.status,
        error: tokens.error,
        description: tokens.error_description,
      });
      throw new AppError(
        `Google authentication failed (${tokens.error || "code_exchange_error"}).`,
        401,
      );
    }
    return tokens.id_token;
  },

  async verifyIdToken(idToken, expectedNonce = null) {
    if (!this.isEnabled()) {
      throw new AppError("Google authentication is currently disabled.", 403);
    }
    try {
      const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
        issuer: ["https://accounts.google.com", "accounts.google.com"],
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      if (!payload.email_verified) {
        throw new AppError("Your Google email address is not verified.", 403);
      }
      if (expectedNonce && payload.nonce !== expectedNonce) {
        throw new AppError(
          "OAuth security nonce mismatch (replay blocked).",
          403,
        );
      }

      return {
        providerUserId: String(payload.sub),
        email: normalizeEmailCanonical(payload.email),
        phone: null,
        name: String(payload.name || "Verified User").slice(0, 150),
      };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("Invalid or expired Google ID token.", 401);
    }
  },
};