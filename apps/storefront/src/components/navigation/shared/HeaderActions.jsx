"use client";

import Link from "next/link";
import { Globe, Heart, Search, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";

const LOCALE_CYCLE = ["en", "ur", "ar"];

export function HeaderActions({
  showSearchIcon = true,
  cartCount = 0,
  wishlistCount = 0,
  onOpenSearch,
  onOpenCart,
  variant = "minimal",
}) {
  const { store } = useStore();
  const { locale, setLocale, t } = useLocale();
  const { displayCurrency } = useCurrency();

  const cycleLocale = () => {
    const idx = LOCALE_CYCLE.indexOf(locale);
    setLocale(LOCALE_CYCLE[(idx + 1) % LOCALE_CYCLE.length]);
  };

  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
      <button
        type="button"
        onClick={cycleLocale}
        aria-label={t("common.language")}
        className="hidden h-9 items-center gap-1.5 rounded-ui border border-border-subtle bg-surface-muted px-2.5 text-[11px] font-medium uppercase tracking-wider text-ink transition-colors hover:border-border-strong lg:inline-flex cursor-pointer"
      >
        <Globe className="size-3.5 text-ink-muted" />
        <span>{locale}</span>
        <span className="text-ink-muted">·</span>
        <span className="tabular-nums">{displayCurrency}</span>
      </button>

      {showSearchIcon ? (
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label={t("common.search")}
          className="inline-flex size-9 items-center justify-center rounded-ui text-ink transition-colors hover:bg-surface-muted cursor-pointer"
        >
          <Search className="size-4.5" strokeWidth={1.75} />
        </button>
      ) : null}

      <Link
        href="/account"
        aria-label={t("common.account")}
        className="hidden size-9 items-center justify-center rounded-ui text-ink transition-colors hover:bg-surface-muted sm:inline-flex"
      >
        <User className="size-4.5" strokeWidth={1.75} />
      </Link>

      <Link
        href="/account?tab=wishlist"
        aria-label={t("common.wishlist")}
        className="relative hidden size-9 items-center justify-center rounded-ui text-ink transition-colors hover:bg-surface-muted md:inline-flex"
      >
        <Heart className="size-4.5" strokeWidth={1.75} />
        {wishlistCount > 0 ? (
          <span className="absolute inset-e-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-on-accent tabular-nums">
            {wishlistCount}
          </span>
        ) : null}
      </Link>

      {!store.geo.catalogueOnly ? (
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={t("common.cart")}
          className={
            variant === "pill"
              ? "sf-btn inline-flex h-9 items-center gap-2 bg-primary px-3.5 text-xs font-medium text-on-primary transition-transform active:scale-[0.97] cursor-pointer"
              : "relative inline-flex size-9 items-center justify-center rounded-ui text-ink transition-colors hover:bg-surface-muted cursor-pointer"
          }
        >
          <ShoppingBag className="size-4.5" strokeWidth={1.75} />
          {variant === "pill" ? (
            <span className="tabular-nums">{cartCount}</span>
          ) : (
            <span className="absolute inset-e-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-on-primary tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
      ) : null}
    </div>
  );
};