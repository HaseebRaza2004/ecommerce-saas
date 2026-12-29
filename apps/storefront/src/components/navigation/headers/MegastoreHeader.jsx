"use client";

import { Menu, Search } from "lucide-react";
import { StoreLogo } from "../shared/StoreLogo";
import { HeaderActions } from "../shared/HeaderActions";
import { CategoryTextRail } from "../shared/CategoryTextRail";
import { useLocale } from "@/context/LocaleContext";

export function MegastoreHeader({
  categories = [],
  scrolled = false,
  cartCount = 0,
  wishlistCount = 0,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
}) {
  const { t } = useLocale();

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? "border-border-strong bg-surface-glass backdrop-blur-xl"
          : "border-border-subtle bg-surface"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:h-18">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t("nav.menu")}
            className="inline-flex size-9 items-center justify-center rounded-ui text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            <Menu className="size-5" strokeWidth={1.75} />
          </button>
          <StoreLogo />
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="sf-field hidden h-10 max-w-xl flex-1 items-center justify-between border-border-subtle bg-surface-muted px-4 text-start text-xs text-ink-muted transition-colors hover:border-border-strong md:flex cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5 truncate">
            <Search className="size-4 shrink-0 text-ink-muted" />
            <span className="truncate">{t("nav.searchPlaceholder")}</span>
          </span>
          <kbd className="rounded border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            /
          </kbd>
        </button>

        <HeaderActions
          showSearchIcon={true}
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          onOpenSearch={onOpenSearch}
          onOpenCart={onOpenCart}
          variant="pill"
        />
      </div>

      <CategoryTextRail categories={categories} />
    </header>
  );
};