"use client";

import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { StoreLogo } from "@/components/navigation/shared/StoreLogo";
import { NewsletterBanner } from "../shared/NewsletterBanner";

const PAYMENT_MARKS = ["Raast QR", "Visa / MC", "JazzCash", "COD"];

export function EditorialFlagshipFooter({ categories = [] }) {
  const { store } = useStore();
  const { t } = useLocale();
  const contact = store.policies?.contactDetails || {};
  const socials = Object.entries(contact.socialLinks || {}).filter(
    ([, url]) => typeof url === "string" && url.startsWith("http"),
  );

  const supportLinks = [
    { href: "/track", label: t("footer.track") },
    { href: "/faqs", label: t("footer.faqs") },
    { href: "/shipping-policy", label: t("footer.shipping") },
    { href: "/refund-policy", label: t("footer.refund") },
    { href: "/privacy-policy", label: t("footer.privacy") },
    { href: "/terms-of-service", label: t("footer.terms") },
    { href: "/contact", label: t("footer.contact") },
  ];

  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface text-start">
      <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-28 sm:px-6 md:pb-12">
        {/* Top Newsletter Ribbon */}
        <div className="sf-surface-muted mb-12 flex flex-col justify-between gap-6 rounded-4xl p-6 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-lg space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              {t("footer.newsletterBadge")}
            </span>
            <h2 className="sf-heading-3 font-semibold text-ink">
              {t("footer.newsletterTitle")}
            </h2>
            <p className="text-xs text-ink-muted">
              {t("footer.newsletterBody")}
            </p>
          </div>
          <NewsletterBanner />
        </div>

        {/* Multi-Column SEO Sitelink Directory */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-4">
            <StoreLogo />
            <p className="max-w-sm text-xs leading-relaxed text-ink-muted sm:text-sm">
              {store.ui.announcementText}
            </p>
            {socials.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {socials.map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-surface-muted px-3.5 py-1.5 text-[11px] font-medium capitalize text-ink transition-colors hover:bg-primary hover:text-on-primary"
                  >
                    {network}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Auto-Synced Categories (Google Sitelinks Engine) */}
          <nav
            aria-label={t("footer.collectionsHeading")}
            className="space-y-3 lg:col-span-3"
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              {t("footer.collectionsHeading")}
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/shop" className="sf-nav-link hover:text-ink">
                  {t("nav.shop")}
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id || cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="sf-nav-link hover:text-ink"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal & Support Hub */}
          <nav
            aria-label={t("footer.supportHeading")}
            className="space-y-3 lg:col-span-2"
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              {t("footer.supportHeading")}
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              {supportLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="sf-nav-link hover:text-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Direct Contact Details */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              {t("footer.contactHeading")}
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-muted sm:text-sm">
              {contact.email ? (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
                  <a
                    href={`mailto:${contact.email}`}
                    dir="ltr"
                    className="hover:text-ink"
                  >
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.phone || store.phone ? (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
                  <a
                    href={`tel:${contact.phone || store.phone}`}
                    dir="ltr"
                    className="tabular-nums hover:text-ink"
                  >
                    {contact.phone || store.phone}
                  </a>
                </li>
              ) : null}
              {contact.address ? (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{contact.address}</span>
                </li>
              ) : null}
              {contact.workingHours ? (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{contact.workingHours}</span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* White-Label Bottom Legal & Payment Trust Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border-subtle pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-muted">
            © 2026 {store.storeName}. {t("footer.rights")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_MARKS.map((mark) => (
              <span
                key={mark}
                className="rounded-full bg-surface-muted px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted"
              >
                {mark}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};