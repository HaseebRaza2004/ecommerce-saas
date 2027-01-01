"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { Alert, Button, Input } from "@/components/ui";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";

export function ShadowAccountUpgradeBox({ customer }) {
  const { t } = useLocale();
  const { pushToast } = useToast();

  const [step, setStep] = useState("idle"); // idle | otp | done
  const [emailOtp, setEmailOtp] = useState("");
  const [password, setPassword] = useState("");
  const [devPreview, setDevPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOtp = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest(API_ENDPOINTS.AUTH.EMAIL_SEND_OTP, {
        method: "POST",
        body: { email: customer.email },
      });
      if (data?.dev_otp_preview) setDevPreview(String(data.dev_otp_preview));
      setStep("otp");
      pushToast({ title: t("orderSuccess.otpSentHint"), tone: "info" });
    } catch (err) {
      setError(err.message || "Could not send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const completeUpgrade = async (e) => {
    e.preventDefault();
    setError("");
    if (emailOtp.trim().length < 6 || password.length < 8) {
      setError("Enter the 6-digit OTP and a password (min 8 characters).");
      return;
    }

    setLoading(true);
    try {
      await apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        body: {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          password,
          emailOtp: emailOtp.trim(),
        },
      });
      setStep("done");
      pushToast({ title: t("orderSuccess.upgradedDone"), tone: "success" });
    } catch (err) {
      setError(err.message || "Account upgrade failed.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "done") {
    return (
      <div className="flex items-center gap-3 rounded-3xl bg-primary-soft p-5 text-start text-sm font-medium text-primary">
        <CheckCircle2 className="size-5 shrink-0" />
        <span>{t("orderSuccess.upgradedDone")}</span>
      </div>
    );
  }

  return (
    <div className="sf-no-print sf-surface space-y-4 rounded-3xl border border-border-subtle p-5 text-start sm:p-6">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <KeyRound className="size-4" />
        </span>
        <div>
          <h3 className="font-heading text-sm font-semibold text-ink sm:text-base">
            {t("orderSuccess.shadowTitle")}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t("orderSuccess.shadowSub")} ({customer.email})
          </p>
        </div>
      </div>

      {step === "idle" ? (
        <Button size="sm" loading={loading} onClick={sendOtp}>
          {t("orderSuccess.sendOtpCta")}
        </Button>
      ) : (
        <form onSubmit={completeUpgrade} className="space-y-3">
          {devPreview ? (
            <p className="text-xs font-mono text-accent">
              Dev OTP: {devPreview}
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t("orderSuccess.otpLabel")}
              forceLtr
              placeholder="482910"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
            />
            <Input
              label={t("orderSuccess.passwordLabel")}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" loading={loading}>
            {t("orderSuccess.upgradeCta")}
          </Button>
        </form>
      )}

      {error ? <Alert tone="accent">{error}</Alert> : null}
    </div>
  );
};