"use client";

import Link from "next/link";
import { ChevronRight, Globe } from "lucide-react";
import { SlideOverDrawer } from "@/components/ui";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";

const LANGS = [
  { code: "en", label: "EN" },
  { code: "ur", label: "اردو" },
  { code: "ar", label: "العربية" },
];

export function MobileMenuDrawer({ open, onClose, categories = [] }) {
  const { store } = useStore();
  const { locale, setLocale, t } = useLocale();

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/shop", label: t("nav.shop") },
    ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
    { href: "/track", label: t("nav.trackOrder") },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      side="start"
      title={store.storeName}
      widthClass="w-[min(20rem,88vw)]"
    >
      <div className="flex h-full flex-col justify-between gap-6">
        <nav
          aria-label={t("nav.menu")}
          className="divide-y divide-border-subtle"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between py-3.5 text-sm font-medium text-ink transition-colors hover:text-primary"
            >
              <span>{item.label}</span>
              <ChevronRight className="size-4 text-ink-muted rtl:rotate-180" />
            </Link>
          ))}
        </nav>

        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Globe className="size-3.5" />
            <span>{t("common.language")}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LANGS.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLocale(item.code)}
                className={`rounded-ui border py-2 text-xs font-medium transition-colors cursor-pointer ${
                  locale === item.code
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border-subtle bg-surface-muted text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
};