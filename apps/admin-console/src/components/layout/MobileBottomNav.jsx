"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, Settings, Store } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";

export function MobileBottomNav({ onOpenMenu }) {
  const pathname = usePathname();
  const { t } = useLocale();

  const navItems = [
    {
      href: "/dashboard",
      label: t("navDashboard"),
      Icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/storefront",
      label: t("navStorefront"),
      Icon: Store,
      active: pathname.startsWith("/storefront"),
    },
    {
      href: "/settings",
      label: t("navSettings"),
      Icon: Settings,
      active:
        pathname.startsWith("/settings") || pathname.startsWith("/security"),
    },
  ];

  const baseCls = (active) =>
    `flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-2 text-[10px] font-medium transition-all ${
      active ? "bg-brand text-brand-ink shadow-sm" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-full border border-line/90 bg-surface/90 p-1.5 shadow-xl backdrop-blur-xl"
      >
        {navItems.map(({ href, label, Icon, active }) => (
          <Link key={href} href={href} className={baseCls(active)}>
            <Icon className="size-4 shrink-0" />
            <span className="max-w-full truncate">{label}</span>
          </Link>
        ))}

        <Button
          variant="plain"
          size="auto"
          onClick={onOpenMenu}
          className={baseCls(false)}
        >
          <Menu className="size-4 shrink-0" />
          <span>{t("menuLabel")}</span>
        </Button>
      </nav>
    </div>
  );
};