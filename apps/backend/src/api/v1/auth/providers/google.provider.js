import { createRemoteJWKSet, jwtVerify } from "jose";
import { AppError } from "../../../../core/errors/AppError.js";
import { normalizeEmailCanonical } from "../../../../utils/identityNormalizer.util.js";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

export const googleProvider = {
  id: "google",
  type: "oauth_oidc",
  isEnabled: () => Boolean(process.env.GOOGLE_CLIENT_ID),

  // Build Google OAuth2 Authorization URL with PKCE and Nonce
  buildAuthUrl({ state, codeChallenge, nonce, callbackUrl }) {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      throw new AppError("Google OAuth is not configured on this server.", 503);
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

  //  Exchange Google OAuth2 Authorization Code for ID Token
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
    const tokens = await res.json();
    if (!res.ok || !tokens.id_token) {
      throw new AppError("Google authentication code exchange failed.", 401);
    }
    return tokens.id_token;
  },

  //  Verify Google ID Token Signature, Claims, and Nonce
  async verifyIdToken(idToken, expectedNonce = null) {
    if (!process.env.GOOGLE_CLIENT_ID) {
      throw new AppError("Google authentication is currently disabled.", 503);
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