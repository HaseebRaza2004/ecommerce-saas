"use client";

import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { normalizeE164, validateLoginForm } from "@/lib/authValidators";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { WhatsappOtpPanel } from "@/components/auth/WhatsappOtpPanel";
import { ForgotPasswordPanel } from "@/components/auth/ForgotPasswordPanel";
import { OmniSocialButtons } from "@/components/auth/OmniSocialButtons";

export function LoginForm({ onSuccess, onStoreSelection }) {
  const { login } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const [subView, setSubView] = useState("credentials");
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  if (subView === "whatsapp") {
    return (
      <WhatsappOtpPanel
        onSuccess={onSuccess}
        onStoreSelection={onStoreSelection}
        onBack={() => setSubView("credentials")}
      />
    );
  }

  if (subView === "forgot") {
    return <ForgotPasswordPanel onBack={() => setSubView("credentials")} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const fieldErrors = validateLoginForm(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    const rawId = form.identifier.trim();
    const identifier = rawId.includes("@") ? rawId : normalizeE164(rawId);

    setBusy(true);
    try {
      const res = await login({ identifier, password: form.password });
      setForm({ identifier: "", password: "" });
      if (res?.requires_store_selection) {
        onStoreSelection?.(res);
        return;
      }
      showToast({
        title: t("welcomeBack"),
        message: "Authenticated with Zero-Trust session.",
        tone: "success",
      });
      onSuccess?.();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        autoComplete="off"
        noValidate
      >
        {apiError && <Alert tone="error" message={apiError} />}
        <Input
          label={t("emailOrPhone")}
          icon={Mail}
          forceLtr
          name="commercia_login_id"
          autoComplete="off"
          placeholder={t("emailPlaceholder")}
          value={form.identifier}
          onChange={(e) =>
            setForm((p) => ({ ...p, identifier: e.target.value }))
          }
          error={errors.identifier}
        />
        <div className="space-y-1.5">
          <Input
            label={t("password")}
            type="password"
            icon={Lock}
            forceLtr
            name="commercia_login_secret"
            autoComplete="new-password"
            placeholder={t("passwordPlaceholder")}
            value={form.password}
            onChange={(e) =>
              setForm((p) => ({ ...p, password: e.target.value }))
            }
            error={errors.password}
          />
          <div className="flex justify-end">
            <Button
              variant="link"
              onClick={() => setSubView("forgot")}
              className="text-xs text-brand"
            >
              {t("forgotLink")}
            </Button>
          </div>
        </div>
        <Button type="submit" fullWidth size="lg" loading={busy}>
          {t("signIn")}
        </Button>
      </form>

      <OmniSocialButtons onSelectWhatsapp={() => setSubView("whatsapp")} />
    </div>
  );
};