"use client";

import { MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";

function sanitizeWhatsAppDigits(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[^\d]/g, "");
}

export function WhatsAppFloatingCta({ contextNote = "" }) {
  const { store } = useStore();
  const { t } = useLocale();

  if (!store.ui.enableWhatsappFloatingButton) return null;

  const rawNumber =
    store.policies?.contactDetails?.whatsapp ||
    store.policies?.contactDetails?.phone ||
    store.phone ||
    "";
  const digits = sanitizeWhatsAppDigits(rawNumber);
  if (digits.length < 7) return null;

  const text = contextNote
    ? `${t("whatsapp.prefillPrefix")} ${store.storeName}, ${contextNote}`
    : `${t("whatsapp.prefillPrefix")} ${store.storeName}, ${t("whatsapp.prefillBody")} ${store.domainUrl || store.storeName}.`;

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsapp.label")}
      className="sf-wa-float sf-sheen-btn fixed bottom-20 inset-s-4 z-40 inline-flex h-11 items-center gap-2.5 rounded-full bg-primary px-4 text-xs font-semibold text-on-primary transition-transform hover:scale-[1.04] active:scale-95 md:bottom-5 md:inset-s-5"
    >
      <span className="relative flex items-center justify-center">
        <MessageCircle className="size-4" strokeWidth={2} />
        <span className="sf-radar-dot absolute -inset-e-0.5 -top-0.5 size-2 rounded-full bg-accent text-accent" />
      </span>
      <span className="hidden sm:inline">{t("whatsapp.shortLabel")}</span>
    </a>
  );
};