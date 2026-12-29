"use client";

import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { StoreLogo } from "../shared/StoreLogo";
import { HeaderActions } from "../shared/HeaderActions";
import { CategoryTextRail } from "../shared/CategoryTextRail";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

export function SplitEditorialHeader({
  categories = [],
  scrolled = false,
  cartCount = 0,
  wishlistCount = 0,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
}) {
  const { t } = useLocale();
  const { store } = useStore();
  const navItems = [
    { href: "/shop", label: t("nav.shop") },
    ...categories.slice(0, 4).map((c) => ({
      href: `/category/${c.slug}`,
      label: c.name,
    })),
    { href: "/track", label: t("nav.trackOrder") },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? "border-border-strong bg-surface-glass backdrop-blur-xl"
          : "border-border-subtle bg-surface"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-18">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t("nav.menu")}
            className="inline-flex size-9 items-center justify-center rounded-ui text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            <Menu className="size-5" strokeWidth={1.75} />
          </button>
          <StoreLogo />

          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden h-9 w-48 items-center gap-2 rounded-full border border-border-subtle bg-surface-muted px-3 text-xs text-ink-muted transition-colors hover:border-border-strong xl:inline-flex cursor-pointer"
          >
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">{t("common.search")}</span>
          </button>
        </div>

        <nav
          aria-label={t("nav.categories")}
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="sf-nav-link text-xs font-medium tracking-wide text-ink-muted transition-colors hover:text-ink"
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
        />
      </div>

      {store.ui.categoryDisplayStyle === "text_bar" ? (
        <CategoryTextRail categories={categories} />
      ) : null}
    </header>
  );
};