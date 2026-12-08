"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { ThemeLocaleControls } from "@/components/ui/ThemeLocaleControls";
import { QuickCreateMenu } from "@/components/layout/QuickCreateMenu";
import { Button } from "@/components/ui/Button";

export function Topbar({ onOpenMobileNav, onOpenSearch }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLocale();

  const storeName = user?.storeName || user?.store_name || "Commercia";
  const pageTitle = pathname.startsWith("/security/sessions")
    ? t("activeDevices")
    : pathname.startsWith("/storefront")
      ? "Storefront"
      : t("dashboard");

  return (
    <div className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <header className="flex h-14 items-center justify-between gap-2 rounded-2xl border border-line bg-surface/90 px-2.5 shadow-xs backdrop-blur-xl sm:h-15 sm:gap-3 sm:rounded-full sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0 md:hidden">
            <Button
              variant="secondary"
              size="icon"
              onClick={onOpenMobileNav}
              aria-label="Open menu"
              className="size-9 rounded-full"
            >
              <Menu className="size-4" />
            </Button>
          </div>

          <div className="flex min-w-0 items-center gap-2 md:hidden">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-bold text-brand-ink">
              C
            </span>
            <span className="truncate text-sm font-semibold text-ink">
              {pageTitle}
            </span>
          </div>

          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 ps-1 text-xs md:flex"
          >
            <span className="max-w-32 truncate font-medium text-muted">
              {storeName}
            </span>
            <ChevronRight className="size-3.5 shrink-0 text-muted/60 rtl:rotate-180" />
            <span className="truncate font-semibold text-ink">{pageTitle}</span>
          </nav>
        </div>

        <div className="hidden flex-1 justify-center px-2 lg:flex">
          <Button
            variant="secondary"
            size="auto"
            align="between"
            onClick={onOpenSearch}
            aria-label={t("searchTrigger")}
            className="group h-10.5! w-full max-w-lg rounded-full border-line bg-surface-subtle/75 px-4 text-sm font-normal text-muted shadow-2xs transition-all hover:border-brand/45 hover:bg-surface cursor-text!"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Search className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand" />
              <span className="truncate text-[13px] text-muted group-hover:text-ink">
                {t("quickSearch")}
              </span>
            </span>
            <kbd className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-muted">
              Ctrl K
            </kbd>
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="lg:hidden">
            <Button
              variant="secondary"
              size="icon"
              onClick={onOpenSearch}
              aria-label={t("searchTrigger")}
              className="size-9 rounded-full"
            >
              <Search className="size-4" />
            </Button>
          </div>

          <Link href="/security/sessions" className="hidden xl:block">
            <Button
              variant="secondary"
              size="sm"
              className="h-9.5 rounded-full px-3.5 text-xs"
            >
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              <ShieldCheck className="size-3.5 text-muted" />
              <span>{t("devices")}</span>
            </Button>
          </Link>

          <div className="hidden md:block">
            <ThemeLocaleControls compact />
          </div>

          <QuickCreateMenu />
        </div>
      </header>
    </div>
  );
};