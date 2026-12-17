"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Menu,
  Package,
  Search,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { Button } from "@/components/ui/Button";

export function MobileBottomNav({ searchOpen, onOpenSearch, onOpenMenu }) {
  const pathname = usePathname();
  const { can } = useAuth();
  const { t } = useLocale();

  const itemCls = (active) =>
    `group flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-2 text-[10px] transition-all duration-200 ease-out active:scale-95 ${
      active
        ? "scale-[1.03] bg-brand font-semibold text-brand-ink shadow-sm"
        : "font-medium text-muted hover:bg-surface-subtle/70 hover:text-ink"
    }`;

  const iconCls = (active) =>
    `size-4 shrink-0 transition-transform duration-200 ${active ? "-translate-y-0.5 scale-105" : "group-hover:-translate-y-0.5"}`;

  const homeActive = pathname === "/dashboard";
  const ordersActive = pathname.startsWith("/orders");
  const catalogActive = pathname.startsWith("/products");

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-full border border-line/90 bg-surface/92 p-1.5 shadow-xl backdrop-blur-xl"
      >
        <Link href="/dashboard" className={itemCls(homeActive)}>
          <LayoutDashboard className={iconCls(homeActive)} />
          <span className="truncate">{t("mobHome")}</span>
        </Link>

        {can("orders.view", "orders.verify_delivery") && (
          <Link href="/orders" className={itemCls(ordersActive)}>
            <ShoppingBag className={iconCls(ordersActive)} />
            <span className="truncate">{t("mobOrders")}</span>
          </Link>
        )}

        <Button
          variant="plain"
          size="auto"
          onClick={onOpenSearch}
          aria-label={t("mobSearch")}
          className={itemCls(searchOpen)}
        >
          <Search className={iconCls(searchOpen)} />
          <span className="truncate">{t("mobSearch")}</span>
        </Button>

        {can("products.manage", "promotions.manage", "reviews.manage") && (
          <Link href="/products" className={itemCls(catalogActive)}>
            <Package className={iconCls(catalogActive)} />
            <span className="truncate">{t("mobCatalog")}</span>
          </Link>
        )}

        <Button
          variant="plain"
          size="auto"
          onClick={onOpenMenu}
          className={itemCls(false)}
        >
          <Menu className={iconCls(false)} />
          <span className="truncate">{t("menuLabel")}</span>
        </Button>
      </nav>
    </div>
  );
};