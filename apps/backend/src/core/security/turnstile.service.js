import { AppError } from "../errors/AppError.js";

// Verify Cloudflare Turnstile Human Token (Prevents Automated OTP Pumping Fraud)
export const verifyTurnstileToken = async (token, clientIp) => {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  // Fail-open in local dev if secret key is not configured yet
  if (!secretKey) {
    if (process.env.NODE_ENV === "production") {
      throw new AppError("Bot protection is misconfigured on the server.", 503);
    }
    return true;
  }

  if (!token || typeof token !== "string" || token.length < 10) {
    throw new AppError(
      "Security verification challenge (Turnstile) is required.",
      400,
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: secretKey,
          response: token,
          remoteip: clientIp,
        }),
        signal: controller.signal,
      },
    );
    const data = await res.json();
    if (!data?.success) {
      throw new AppError(
        "Human verification failed. Please refresh and try again.",
        403,
      );
    }
    return true;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      "Security verification service temporarily unavailable.",
      503,
    );
  } finally {
    clearTimeout(timeout);
  }
};