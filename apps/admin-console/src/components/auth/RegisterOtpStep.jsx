"use client";

import { ArrowLeft, KeyRound } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function RegisterOtpStep({
  email,
  emailOtp,
  onChangeOtp,
  devPreview,
  otpError,
  apiError,
  busy,
  seconds,
  isCoolingDown,
  onResend,
  onEditDetails,
  onSubmit,
}) {
  const { t } = useLocale();

  return (
    <form
      onSubmit={onSubmit}
      className="animate-fade-in space-y-4 text-start"
      noValidate
    >
      <Alert
        tone="info"
        title={t("verifyEmailTitle")}
        message={`${t("verifyEmailSub")} ${email}`}
      />
      {devPreview && (
        <Alert
          tone="success"
          title="Dev Email OTP"
          message={`Use code ${devPreview}`}
        />
      )}
      {apiError && <Alert tone="error" message={apiError} />}

      <Input
        label={t("otpCode")}
        icon={KeyRound}
        forceLtr
        inputMode="numeric"
        maxLength={6}
        placeholder="482910"
        value={emailOtp}
        onChange={(e) => onChangeOtp(e.target.value.replace(/\D/g, ""))}
        error={otpError}
      />

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          disabled={isCoolingDown || busy}
          onClick={onResend}
        >
          {isCoolingDown ? `${seconds}s` : t("resendOtp")}
        </Button>
        <Button type="submit" fullWidth size="lg" loading={busy}>
          {t("verifyCreateStore")}
        </Button>
      </div>

      <Button
        variant="link"
        onClick={onEditDetails}
        className="w-full justify-center gap-1.5 text-xs"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        <span>{t("editStoreDetails")}</span>
      </Button>
    </form>
  );
};