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
    : t("dashboard");

  return (
    <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-2 border-b border-line bg-surface/90 px-3 backdrop-blur-md sm:gap-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="shrink-0 lg:hidden">
          <Button
            variant="secondary"
            size="icon"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="rounded-full"
          >
            <Menu className="size-4" />
          </Button>
        </div>

        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-1.5 text-xs xl:flex"
        >
          <span className="max-w-36 truncate font-medium text-muted">
            {storeName}
          </span>
          <ChevronRight className="size-3.5 shrink-0 text-muted/60 rtl:rotate-180" />
          <span className="font-semibold text-ink">{pageTitle}</span>
        </nav>
      </div>

      <div className="flex flex-1 justify-center px-1">
        <Button
          variant="secondary"
          size="auto"
          align="between"
          onClick={onOpenSearch}
          aria-label={t("searchTrigger")}
          className="group h-9.5 w-full max-w-md rounded-full border-line bg-surface-subtle/70 px-3.5 text-xs font-normal text-muted transition-all hover:border-brand/40 hover:bg-surface lg:max-w-lg"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Search className="size-3.5 shrink-0 text-muted transition-colors group-hover:text-brand" />
            <span className="truncate text-xs text-muted group-hover:text-ink">
              {t("quickSearch")}
            </span>
          </span>
          <kbd className="hidden shrink-0 whitespace-nowrap rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] font-medium text-muted sm:inline-flex">
            Ctrl K
          </kbd>
        </Button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link href="/security/sessions" className="hidden md:block">
          <Button
            variant="secondary"
            size="sm"
            className="h-9 rounded-full px-3 text-xs"
          >
            <span
              className="size-1.5 rounded-full bg-success"
              aria-hidden="true"
            />
            <ShieldCheck className="size-3.5 text-muted" />
            <span>{t("devices")}</span>
          </Button>
        </Link>

        <div className="hidden sm:block">
          <ThemeLocaleControls compact />
        </div>

        <QuickCreateMenu />
      </div>
    </header>
  );
};