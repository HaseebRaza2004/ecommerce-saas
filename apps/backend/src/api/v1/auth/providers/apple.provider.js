import { createRemoteJWKSet, jwtVerify, SignJWT, importPKCS8 } from "jose";
import { AppError } from "../../../../core/errors/AppError.js";
import { normalizeEmailCanonical } from "../../../../utils/identityNormalizer.util.js";

const APPLE_JWKS = createRemoteJWKSet(
  new URL("https://appleid.apple.com/auth/keys"),
);

const generateAppleClientSecret = async () => {
  const privateKeyPem = String(process.env.APPLE_PRIVATE_KEY || "").replace(
    /\\n/g,
    "\n",
  );
  const key = await importPKCS8(privateKeyPem, "ES256");

  return await new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: process.env.APPLE_KEY_ID })
    .setIssuer(process.env.APPLE_TEAM_ID)
    .setSubject(process.env.APPLE_CLIENT_ID)
    .setAudience("https://appleid.apple.com")
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(key);
};

export const appleProvider = {
  id: "apple",
  type: "oauth_oidc",
  isEnabled: () =>
    process.env.APPLE_AUTH_ENABLED === "true" &&
    Boolean(process.env.APPLE_CLIENT_ID),

  buildAuthUrl({ state, nonce, callbackUrl }) {
    if (!this.isEnabled()) {
      throw new AppError("Apple Sign-In is not enabled yet.", 503);
    }
    const params = new URLSearchParams({
      client_id: process.env.APPLE_CLIENT_ID,
      redirect_uri: callbackUrl,
      response_type: "code id_token",
      response_mode: "form_post",
      scope: "name email",
      state,
      nonce,
    });
    return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
  },

  async exchangeCode({ code, callbackUrl }) {
    const clientSecret = await generateAppleClientSecret();
    const res = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.APPLE_CLIENT_ID,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: callbackUrl,
      }),
    });
    const tokens = await res.json();
    if (!res.ok || !tokens.id_token) {
      throw new AppError("Apple authorization code exchange failed.", 401);
    }
    return tokens.id_token;
  },

  async verifyIdToken(
    idToken,
    expectedNonce = null,
    firstLoginUserJson = null,
  ) {
    if (!process.env.APPLE_CLIENT_ID) {
      throw new AppError("Apple Sign-In is not configured.", 503);
    }
    try {
      const { payload } = await jwtVerify(idToken, APPLE_JWKS, {
        issuer: "https://appleid.apple.com",
        audience: process.env.APPLE_CLIENT_ID,
      });

      if (expectedNonce && payload.nonce !== expectedNonce) {
        throw new AppError("Apple OAuth nonce mismatch (replay blocked).", 403);
      }

      let fullName = "Apple User";
      if (firstLoginUserJson?.name) {
        const { firstName = "", lastName = "" } = firstLoginUserJson.name;
        const joined = `${firstName} ${lastName}`.trim();
        if (joined) fullName = joined.slice(0, 150);
      }

      return {
        providerUserId: String(payload.sub),
        email: payload.email ? normalizeEmailCanonical(payload.email) : null,
        isPrivateRelayEmail: Boolean(payload.is_private_email),
        phone: null,
        name: fullName,
      };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("Invalid or expired Apple ID token.", 401);
    }
  },
};