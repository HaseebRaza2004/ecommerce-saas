"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, Moon, Search, Sun } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useTheme } from "@/context/ThemeContext";
import { QuickCreateMenu } from "@/components/layout/QuickCreateMenu";
import { Button } from "@/components/ui/Button";

function resolvePageKey(pathname) {
  if (pathname.startsWith("/storefront")) return "navStorefront";
  if (pathname.startsWith("/products")) return "navCatalog";
  if (pathname.startsWith("/orders")) return "navOrders";
  if (pathname.startsWith("/payments")) return "navPayments";
  if (pathname.startsWith("/kyc")) return "navKyc";
  if (pathname.startsWith("/staff")) return "navStaff";
  if (pathname.startsWith("/settings")) return "navSettings";
  if (pathname.startsWith("/security/sessions")) return "navDevices";
  return "navDashboard";
}

export function Topbar({ onOpenSearch }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLocale();
  const { mode, toggleMode } = useTheme();

  const storeName = user?.storeName || user?.store_name || "Commercia";
  const pageTitle = t(resolvePageKey(pathname));

  return (
    <div className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <header className="flex h-14 items-center justify-between gap-2 rounded-2xl border border-line bg-surface/92 px-3 shadow-card backdrop-blur-xl sm:h-15 sm:gap-4 sm:rounded-full sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex min-w-0 items-center gap-2 md:hidden">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand text-xs font-bold text-brand-ink shadow-xs">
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
            className="group h-10.5! w-full max-w-md rounded-full border-line bg-surface-subtle/75 px-4 text-sm font-normal text-muted transition-all hover:border-brand/45 hover:bg-surface lg:max-w-xl cursor-text"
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

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={toggleMode}
            aria-label={mode === "dark" ? t("lightMode") : t("darkMode")}
            title={mode === "dark" ? t("lightMode") : t("darkMode")}
            className="group size-9.5 rounded-full"
          >
            {mode === "dark" ? (
              <Sun className="size-4 text-warning transition-transform duration-300 group-hover:rotate-45" />
            ) : (
              <Moon className="size-4 text-muted transition-transform duration-300 group-hover:-rotate-12 group-hover:text-brand" />
            )}
          </Button>

          <QuickCreateMenu />
        </div>
      </header>
    </div>
  );
};