"use client";

import Link from "next/link";
import { Menu, Search, ShieldCheck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { ThemeLocaleControls } from "@/components/ui/ThemeLocaleControls";
import { Button } from "@/components/ui/Button";

export function Topbar({ onOpenMobileNav, onOpenSearch }) {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line bg-surface/95 px-3 backdrop-blur-md sm:gap-4 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <div className="shrink-0 lg:hidden">
          <Button
            variant="secondary"
            size="icon"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
          >
            <Menu className="size-4" />
          </Button>
        </div>

        <Button
          variant="secondary"
          size="auto"
          align="between"
          onClick={onOpenSearch}
          aria-label={t("searchTrigger")}
          className="group h-9.5 w-9.5 justify-center rounded-xl border-line bg-canvas/85 p-0 text-sm font-normal text-muted shadow-2xs transition-all hover:border-brand/50 hover:bg-surface hover:shadow-xs sm:h-10 sm:w-full sm:max-w-xs sm:justify-between sm:px-3.5 md:max-w-sm lg:max-w-md xl:max-w-lg"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Search className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand" />
            <span className="hidden truncate text-xs text-muted transition-colors group-hover:text-ink sm:inline md:text-sm">
              {t("quickSearch")}
            </span>
          </span>
          <kbd className="hidden shrink-0 whitespace-nowrap rounded-lg border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-muted shadow-2xs sm:inline-flex">
            Ctrl K
          </kbd>
        </Button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link href="/security/sessions">
          <Button variant="soft" size="sm" className="h-8.5">
            <ShieldCheck className="size-3.5 shrink-0" />
            <span className="hidden sm:inline">{t("devices")}</span>
          </Button>
        </Link>

        <span aria-hidden="true" className="hidden h-5 w-px bg-line sm:block" />

        <ThemeLocaleControls compact />
      </div>
    </header>
  );
};