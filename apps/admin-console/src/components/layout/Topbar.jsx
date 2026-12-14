"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, Settings } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { QuickCreateMenu } from "@/components/layout/QuickCreateMenu";
import { Button } from "@/components/ui/Button";

function resolvePageKey(pathname) {
  if (pathname.startsWith("/storefront")) return "navStorefront";
  if (pathname.startsWith("/staff")) return "navStaff";
  if (pathname.startsWith("/settings")) return "navSettings";
  if (pathname.startsWith("/security/sessions")) return "navDevices";
  if (pathname.startsWith("/kyc")) return "navKyc";
  if (pathname.startsWith("/products")) return "navCatalog";
  return "navDashboard";
}

export function Topbar({ onOpenMobileNav, onOpenSearch }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLocale();

  const storeName = user?.storeName || user?.store_name || "Commercia";
  const pageTitle = t(resolvePageKey(pathname));

  return (
    <div className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <header className="flex h-14 items-center justify-between gap-2 rounded-2xl border border-line bg-surface/92 px-2.5 shadow-card backdrop-blur-xl sm:h-15 sm:gap-4 sm:rounded-full sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0 md:hidden">
            <Button
              variant="secondary"
              size="icon"
              onClick={onOpenMobileNav}
              aria-label={t("menuLabel")}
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
            <span className="max-w-36 truncate font-medium text-muted">
              {storeName}
            </span>
            <ChevronRight className="size-3.5 shrink-0 text-muted/60 rtl:rotate-180" />
            <span className="truncate font-semibold text-ink">{pageTitle}</span>
          </nav>
        </div>

        <div className="hidden flex-1 justify-center px-2 md:flex">
          <Button
            variant="secondary"
            size="auto"
            align="between"
            onClick={onOpenSearch}
            aria-label={t("searchTrigger")}
            className="group h-9.5! w-full max-w-md rounded-full border-line bg-surface-subtle/75 px-4 text-sm font-normal text-muted transition-all hover:border-brand/45 hover:bg-surface lg:max-w-xl cursor-text!"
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
          <div className="md:hidden">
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

          <Link
            href="/settings"
            aria-label={t("navSettings")}
            title={t("navSettings")}
          >
            <Button
              variant="secondary"
              size="icon"
              className="size-9.5 rounded-full"
            >
              <Settings className="size-4 text-muted" />
            </Button>
          </Link>

          <QuickCreateMenu />
        </div>
      </header>
    </div>
  );
};