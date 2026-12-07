"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, Search, ShieldCheck } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";

export function MobileBottomNav({ onOpenSearch, onOpenMenu }) {
  const pathname = usePathname();
  const { t } = useLocale();

  const itemCls = (active) =>
    `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
      active ? "text-brand" : "text-muted hover:text-ink"
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center border-t border-line bg-surface/95 px-2 backdrop-blur-md md:hidden"
    >
      <Link href="/dashboard" className={itemCls(pathname === "/dashboard")}>
        <LayoutDashboard className="size-4" />
        <span>{t("dashboard")}</span>
      </Link>

      <Button
        variant="plain"
        size="auto"
        onClick={onOpenSearch}
        className={itemCls(false)}
      >
        <Search className="size-4" />
        <span>Search</span>
      </Button>

      <Link
        href="/security/sessions"
        className={itemCls(pathname === "/security/sessions")}
      >
        <ShieldCheck className="size-4" />
        <span>{t("devices")}</span>
      </Link>

      <Button
        variant="plain"
        size="auto"
        onClick={onOpenMenu}
        className={itemCls(false)}
      >
        <Menu className="size-4" />
        <span>Menu</span>
      </Button>
    </nav>
  );
};