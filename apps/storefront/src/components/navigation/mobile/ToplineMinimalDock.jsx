"use client";

import Link from "next/link";
import { Compass, Home, Search, ShoppingBag, User } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

export function ToplineMinimalDock({
  activeTab = "home",
  cartCount = 0,
  onOpenSearch,
  onOpenCart,
}) {
  const { t } = useLocale();
  const { store } = useStore();

  const items = [
    { id: "home", href: "/", icon: Home, label: t("nav.home") },
    { id: "shop", href: "/shop", icon: Compass, label: t("nav.shop") },
    {
      id: "search",
      action: onOpenSearch,
      icon: Search,
      label: t("common.search"),
    },
    ...(!store.geo.catalogueOnly
      ? [
          {
            id: "cart",
            action: onOpenCart,
            icon: ShoppingBag,
            label: t("common.cart"),
            badge: cartCount,
          },
        ]
      : []),
    { id: "account", href: "/account", icon: User, label: t("common.account") },
  ];

  return (
    <nav
      aria-label={t("nav.menu")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface-glass backdrop-blur-xl md:hidden"
    >
      <div className="grid h-14 grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeTab;
          const cls = `relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
            active ? "text-primary" : "text-ink-muted"
          }`;

          const inner = (
            <>
              <span
                aria-hidden="true"
                className={`absolute inset-x-4 top-0 h-0.5 rounded-full transition-opacity ${
                  active ? "bg-primary opacity-100" : "opacity-0"
                }`}
              />
              <Icon className="size-4.5" strokeWidth={active ? 2 : 1.65} />
              <span>{item.label}</span>
              {item.badge > 0 ? (
                <span className="absolute inset-e-3 top-1.5 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] font-semibold text-on-accent tabular-nums">
                  {item.badge}
                </span>
              ) : null}
            </>
          );

          return item.href ? (
            <Link
              key={item.id}
              href={item.href}
              aria-label={item.label}
              className={cls}
            >
              {inner}
            </Link>
          ) : (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              aria-label={item.label}
              className={cls}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </nav>
  );
};