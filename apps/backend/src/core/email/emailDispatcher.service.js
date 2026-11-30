import { AppError } from "../errors/AppError.js";

// Send Transactional Email via Configured Provider (Cloudflare Email or Resend)
export const sendTransactionalEmail = async ({ to, subject, html, text }) => {
  const provider = (process.env.EMAIL_PROVIDER || "console").toLowerCase();
  const from = process.env.EMAIL_FROM || "no-reply@yourdomain.com";

  if (provider === "cloudflare") {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_EMAIL_API_TOKEN;
    if (!accountId || !apiToken) {
      throw new AppError(
        "Cloudflare Email Service credentials are not configured.",
        503,
      );
    }

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to, subject, html, text }),
      },
    );

    if (!res.ok)
      throw new AppError(
        "Failed to deliver email via Cloudflare Email Service.",
        502,
      );
    return { provider: "cloudflare", sent: true };
  }

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new AppError("Resend API key is not configured.", 503);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
    });

    if (!res.ok) throw new AppError("Failed to deliver email via Resend.", 502);
    return { provider: "resend", sent: true };
  }

  // Safe local dev fallback (never logs OTPs in production)
  if (process.env.NODE_ENV !== "production") {
    console.info(`📧 [DEV EMAIL -> ${to}] ${subject}`);
    return { provider: "console", sent: true };
  }

  throw new AppError("No production EMAIL_PROVIDER configured.", 503);
};