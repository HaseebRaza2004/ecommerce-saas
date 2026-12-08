"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, ShieldCheck, Store } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";

export function MobileBottomNav({ onOpenMenu }) {
  const pathname = usePathname();
  const { t } = useLocale();

  const navItems = [
    {
      href: "/dashboard",
      label: t("dashboard"),
      Icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/storefront",
      label: "Store",
      Icon: Store,
      active: pathname.startsWith("/storefront"),
    },
    {
      href: "/security/sessions",
      label: t("devices"),
      Icon: ShieldCheck,
      active: pathname.startsWith("/security/sessions"),
    },
  ];

  const baseCls = (active) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-medium transition-all ${
      active ? "bg-brand text-brand-ink shadow-sm" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-full border border-line/90 bg-surface/88 p-1.5 shadow-xl backdrop-blur-xl"
      >
        {navItems.map(({ href, label, Icon, active }) => (
          <Link key={href} href={href} className={baseCls(active)}>
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        ))}

        <Button
          variant="plain"
          size="auto"
          onClick={onOpenMenu}
          className={baseCls(false)}
        >
          <Menu className="size-4 shrink-0" />
          <span>Menu</span>
        </Button>
      </nav>
    </div>
  );
};