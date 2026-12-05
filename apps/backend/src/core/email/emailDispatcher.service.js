import { AppError } from "../errors/AppError.js";

const fetchWithTimeout = async (url, options, timeoutMs = 8000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    const reason =
      err.name === "AbortError" ? "Email provider timed out." : err.message;
    throw new AppError(`Email delivery network error: ${reason}`, 502);
  } finally {
    clearTimeout(timer);
  }
};

/**
 * 📤 Pluggable Transactional Email Dispatcher (Cloudflare Email Service | Resend | Dev Console)
 */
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

    const res = await fetchWithTimeout(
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

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.success === false) {
      const cfErr = data?.errors?.[0];
      console.error("[Cloudflare Email Error]", {
        status: res.status,
        errors: data?.errors,
      });
      throw new AppError(
        `Cloudflare Email failed (${cfErr?.code || res.status}): ${cfErr?.message || "Verify domain onboarding, token permission, or recipient status."}`,
        502,
      );
    }

    if (data?.result?.permanent_bounces?.length > 0) {
      throw new AppError("Recipient email address permanently bounced.", 400);
    }

    return {
      provider: "cloudflare",
      sent: true,
      messageId: data?.result?.message_id || null,
    };
  }

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new AppError("Resend API key is not configured.", 503);

    const res = await fetchWithTimeout("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("[Resend Email Error]", {
        status: res.status,
        message: data?.message,
      });
      throw new AppError(
        `Resend Email failed: ${data?.message || res.statusText}`,
        502,
      );
    }
    return { provider: "resend", sent: true, messageId: data?.id || null };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`📧 [DEV EMAIL -> ${to}] ${subject}`);
    return { provider: "console", sent: true };
  }

  throw new AppError("No production EMAIL_PROVIDER configured.", 503);
};