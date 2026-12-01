"use client";

import { useState } from "react";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { authService } from "@/services/auth.service";
import { validateEmailOnly, validatePasswordReset } from "@/lib/authValidators";
import { useCooldown } from "@/hooks/useCooldown";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar";

export function ForgotPasswordPanel({ onBack }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const { seconds, isCoolingDown, startCooldown } = useCooldown();
  const [form, setForm] = useState({ email: "", otpCode: "", newPassword: "" });
  const [step, setStep] = useState(1);
  const [devPreview, setDevPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const requestCode = async () => {
    const res = await authService.forgotPassword({ email: form.email });
    setStep(2);
    setDevPreview(res?.dev_otp_preview || "");
    startCooldown(60);
    showToast({
      title: t("resetCodeSent"),
      message: t("resetCodeHint"),
      tone: "info",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    if (step === 1) {
      const emailErr = validateEmailOnly(form.email);
      setErrors(emailErr ? { email: emailErr } : {});
      if (emailErr) return;
      setBusy(true);
      try {
        await requestCode();
      } catch (err) {
        setApiError(err.message);
      } finally {
        setBusy(false);
      }
      return;
    }

    const fieldErrors = validatePasswordReset(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;
    setBusy(true);
    try {
      await authService.resetPassword(form);
      showToast({
        title: t("passwordUpdated"),
        message: t("passwordUpdatedSub"),
        tone: "success",
      });
      onBack?.();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-in space-y-4 text-start"
      noValidate
    >
      <div className="space-y-1">
        <p className="text-sm font-semibold text-ink">{t("forgotTitle")}</p>
        <p className="text-xs text-muted">{t("forgotSub")}</p>
      </div>
      {apiError && <Alert tone="error" message={apiError} />}
      {devPreview && (
        <Alert
          tone="info"
          title="Dev Reset OTP"
          message={`Use code ${devPreview}`}
        />
      )}
      <Input
        label={t("businessEmail")}
        type="email"
        icon={Mail}
        forceLtr
        disabled={step === 2 || busy}
        value={form.email}
        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        error={errors.email}
      />
      {step === 2 && (
        <>
          <Input
            label={t("otpCode")}
            icon={KeyRound}
            forceLtr
            inputMode="numeric"
            maxLength={6}
            placeholder="482910"
            value={form.otpCode}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                otpCode: e.target.value.replace(/\D/g, ""),
              }))
            }
            error={errors.otpCode}
          />
          <Input
            label={t("newPassword")}
            type="password"
            icon={Lock}
            forceLtr
            autoComplete="new-password"
            placeholder={t("strongPassPlaceholder")}
            value={form.newPassword}
            onChange={(e) =>
              setForm((p) => ({ ...p, newPassword: e.target.value }))
            }
            error={errors.newPassword}
          />
          <PasswordStrengthBar password={form.newPassword} />
        </>
      )}
      <div className="flex items-center gap-2">
        {step === 2 && (
          <Button
            variant="secondary"
            disabled={isCoolingDown || busy}
            onClick={async () => {
              setBusy(true);
              setApiError("");
              try {
                await requestCode();
              } catch (err) {
                setApiError(err.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {isCoolingDown ? `${seconds}s` : t("resendOtp")}
          </Button>
        )}
        <Button type="submit" fullWidth size="lg" loading={busy}>
          {step === 1 ? t("sendResetCode") : t("confirmReset")}
        </Button>
      </div>
      <Button
        variant="link"
        onClick={onBack}
        className="w-full justify-center gap-1.5 text-xs"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        <span>{t("backToPassword")}</span>
      </Button>
    </form>
  );
};