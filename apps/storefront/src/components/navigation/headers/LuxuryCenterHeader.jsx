"use client";

import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { StoreLogo } from "../shared/StoreLogo";
import { HeaderActions } from "../shared/HeaderActions";
import { CategoryTextRail } from "../shared/CategoryTextRail";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

export function LuxuryCenterHeader({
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
  const topCats = categories.slice(0, 3);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? "border-border-subtle bg-surface-glass backdrop-blur-xl"
          : "border-border-subtle bg-surface"
      }`}
    >
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:h-18">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t("nav.menu")}
            className="inline-flex size-9 items-center justify-center rounded-ui text-ink hover:bg-surface-muted cursor-pointer"
          >
            <Menu className="size-5" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t("common.search")}
            className="hidden items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-ink md:inline-flex cursor-pointer"
          >
            <Search className="size-4" strokeWidth={1.6} />
            <span className="hidden lg:inline">{t("common.search")}</span>
          </button>

          <nav
            aria-label={t("nav.categories")}
            className="hidden items-center gap-5 xl:flex ms-3"
          >
            {topCats.map((cat) => (
              <Link
                key={cat.id || cat.slug}
                href={`/category/${cat.slug}`}
                className="sf-nav-link text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted hover:text-ink"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex justify-center">
          <StoreLogo />
        </div>

        <div className="flex justify-end">
          <HeaderActions
            showSearchIcon={false}
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            onOpenSearch={onOpenSearch}
            onOpenCart={onOpenCart}
          />
        </div>
      </div>

      {store.ui.categoryDisplayStyle === "text_bar" ? (
        <CategoryTextRail categories={categories} />
      ) : null}
    </header>
  );
};