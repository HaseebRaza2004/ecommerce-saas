"use client";

import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { NewsletterBanner } from "../shared/NewsletterBanner";

export function MinimalAtelierFooter({ categories = [] }) {
  const { store } = useStore();
  const { t } = useLocale();

  const legalLinks = [
    { href: "/shop", label: t("nav.shop") },
    ...categories.slice(0, 4).map((c) => ({
      href: `/category/${c.slug}`,
      label: c.name,
    })),
    { href: "/track", label: t("footer.track") },
    { href: "/faqs", label: t("footer.faqs") },
    { href: "/privacy-policy", label: t("footer.privacy") },
    { href: "/terms-of-service", label: t("footer.terms") },
    { href: "/contact", label: t("footer.contact") },
  ];

  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 pt-14 pb-28 text-center sm:px-6 md:pb-14">
        <p className="font-heading text-3xl font-semibold uppercase tracking-[0.22em] text-ink sm:text-5xl">
          {store.storeName}
        </p>

        <NewsletterBanner compact />

        <nav
          aria-label={t("footer.supportHeading")}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5"
        >
          {legalLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="sf-nav-link text-xs font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="border-t border-border-subtle pt-6 text-xs text-ink-muted w-full">
          © 2026 {store.storeName}. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
};