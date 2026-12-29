"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { StoreLogo } from "../shared/StoreLogo";
import { HeaderActions } from "../shared/HeaderActions";
import { useLocale } from "@/context/LocaleContext";

export function FloatingIslandHeader({
  categories = [],
  scrolled = false,
  cartCount = 0,
  wishlistCount = 0,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
}) {
  const { t } = useLocale();
  const navItems = [
    { href: "/shop", label: t("nav.shop") },
    ...categories.slice(0, 4).map((c) => ({
      href: `/category/${c.slug}`,
      label: c.name,
    })),
    { href: "/track", label: t("nav.trackOrder") },
  ];

  return (
    <div className="sticky top-0 z-40 px-3 pt-2.5 pb-1 sm:px-6">
      <header
        className={`mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 rounded-full border px-3.5 transition-[background-color,border-color,transform] duration-250 sm:h-16 sm:px-5 ${
          scrolled
            ? "border-border-strong bg-surface-glass backdrop-blur-xl"
            : "border-border-subtle bg-surface-elevated/95 backdrop-blur-md"
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t("nav.menu")}
            className="inline-flex size-9 items-center justify-center rounded-full text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            <Menu className="size-4.5" strokeWidth={1.75} />
          </button>
          <StoreLogo compact />
        </div>

        <nav
          aria-label={t("nav.categories")}
          className="hidden items-center gap-1 rounded-full border border-border-subtle bg-surface p-1 lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <HeaderActions
          showSearchIcon={true}
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          onOpenSearch={onOpenSearch}
          onOpenCart={onOpenCart}
          variant="pill"
        />
      </header>
    </div>
  );
};