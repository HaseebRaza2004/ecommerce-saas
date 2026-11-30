// Build OTP Email Template (HTML + Plain Text)
export const buildOtpEmailTemplate = ({
  purpose,
  otpCode,
  brandName = "CommerceOS",
}) => {
  const isReset = purpose === "password_reset";
  const subject = isReset
    ? `${otpCode} is your ${brandName} password reset code`
    : `${otpCode} is your ${brandName} verification code`;

  const heading = isReset ? "Reset Your Password" : "Verify Your Email Address";
  const bodyLine = isReset
    ? "Use this one-time code to reset your password. If you did not request this, ignore this email."
    : "Use this one-time code to complete your account registration.";

  const text = `${heading}\n\nYour code: ${otpCode}\n\n${bodyLine}\nThis code expires in 5 minutes. Never share it with anyone.`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#111827;">${heading}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.5;">${bodyLine}</p>
      <div style="margin:24px 0;padding:16px;background:#f3f4f6;border-radius:8px;text-align:center;font-size:32px;font-weight:700;letter-spacing:8px;color:#111827;">
        ${otpCode}
      </div>
      <p style="color:#6b7280;font-size:12px;">Expires in 5 minutes. For your security, do not share this code.</p>
    </div>
  `.trim();

  return { subject, html, text };
};