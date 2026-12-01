"use client";

import { useState } from "react";
import { Globe, Lock, Mail, Phone, Store } from "lucide-react";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";
import { useCooldown } from "@/hooks/useCooldown";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import {
  normalizeE164,
  sanitizeDomain,
  validateOtpCode,
  validateRegisterStep1,
} from "@/lib/authValidators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar";
import { RegisterOtpStep } from "@/components/auth/RegisterOtpStep";

export function RegisterForm({ onSuccess }) {
  const { registerMerchant } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const { seconds, isCoolingDown, startCooldown } = useCooldown();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    storeName: "",
    domainUrl: "",
    email: "",
    phone: "",
    password: "",
    emailOtp: "",
  });
  const [devPreview, setDevPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  const sendOtp = async () => {
    const res = await authService.sendEmailOtp({ email: form.email });
    setDevPreview(res?.dev_otp_preview || "");
    setStep(2);
    startCooldown(60);
    showToast({
      title: t("verifyEmailTitle"),
      message: `${t("verifyEmailSub")} ${form.email}`,
      tone: "info",
    });
  };

  const handleStep1 = async (e) => {
    e.preventDefault();
    setApiError("");
    const fieldErrors = validateRegisterStep1(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;
    setBusy(true);
    try {
      await sendOtp();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    setApiError("");
    const otpErr = validateOtpCode(form.emailOtp);
    setErrors(otpErr ? { emailOtp: otpErr } : {});
    if (otpErr) return;
    setBusy(true);
    try {
      await registerMerchant({
        ...form,
        domainUrl: sanitizeDomain(form.domainUrl),
        phone: normalizeE164(form.phone),
      });
      showToast({
        title: t("createStore"),
        message: "Your merchant console is ready.",
        tone: "success",
      });
      onSuccess?.();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (step === 2) {
    return (
      <RegisterOtpStep
        email={form.email}
        emailOtp={form.emailOtp}
        devPreview={devPreview}
        otpError={errors.emailOtp}
        apiError={apiError}
        busy={busy}
        seconds={seconds}
        isCoolingDown={isCoolingDown}
        onChangeOtp={(val) => setForm((p) => ({ ...p, emailOtp: val }))}
        onResend={async () => {
          setBusy(true);
          setApiError("");
          try {
            await sendOtp();
          } catch (err) {
            setApiError(err.message);
          } finally {
            setBusy(false);
          }
        }}
        onEditDetails={() => {
          setStep(1);
          setApiError("");
        }}
        onSubmit={handleStep2}
      />
    );
  }

  return (
    <form onSubmit={handleStep1} className="space-y-3.5" noValidate>
      {apiError && <Alert tone="error" message={apiError} />}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Input
          label={t("storeName")}
          icon={Store}
          placeholder="Electro Hub"
          value={form.storeName}
          onChange={update("storeName")}
          error={errors.storeName}
        />
        <Input
          label={t("storeDomain")}
          icon={Globe}
          forceLtr
          placeholder="electrohub.pk"
          value={form.domainUrl}
          onChange={update("domainUrl")}
          error={errors.domainUrl}
        />
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Input
          label={t("businessEmail")}
          type="email"
          icon={Mail}
          forceLtr
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          value={form.email}
          onChange={update("email")}
          error={errors.email}
        />
        <Input
          label={t("whatsappPhone")}
          icon={Phone}
          forceLtr
          placeholder="+923001234567"
          value={form.phone}
          onChange={update("phone")}
          error={errors.phone}
        />
      </div>
      <Input
        label={t("strongPassword")}
        type="password"
        icon={Lock}
        forceLtr
        autoComplete="new-password"
        placeholder={t("strongPassPlaceholder")}
        value={form.password}
        onChange={update("password")}
        error={errors.password}
      />
      <PasswordStrengthBar password={form.password} />
      <Button type="submit" fullWidth size="lg" loading={busy}>
        {t("continueVerifyEmail")}
      </Button>
    </form>
  );
};