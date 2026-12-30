"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterBanner({ compact = false }) {
  const { t } = useLocale();
  const { pushToast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleaned)) {
      setError(t("footer.newsletterInvalid"));
      return;
    }
    setError("");
    setSubscribed(true);
    setEmail("");
    pushToast({ title: t("footer.newsletterSuccess") });
  };

  if (subscribed) {
    return (
      <div className="sf-surface flex items-center gap-2.5 rounded-full px-5 py-3 text-xs font-medium text-ink">
        <CheckCircle2 className="size-4 shrink-0 text-accent" />
        <span>{t("footer.newsletterSuccess")}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`w-full ${compact ? "max-w-md" : "max-w-xl"}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="email"
          dir="ltr"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder={t("footer.newsletterPlaceholder")}
          aria-label={t("footer.newsletterPlaceholder")}
          aria-invalid={Boolean(error)}
          className="sf-field h-11 flex-1 rounded-full border-border-subtle bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          className="sf-btn sf-sheen-btn inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-[0.14em] text-on-primary transition-transform active:scale-[0.98] cursor-pointer"
        >
          <span>{t("footer.newsletterCta")}</span>
          <ArrowRight className="size-3.5 rtl:rotate-180" />
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 ps-3 text-start text-xs text-accent">
          {error}
        </p>
      ) : null}
    </form>
  );
};