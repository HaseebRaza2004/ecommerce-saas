"use client";

import Link from "next/link";
import { Compass, Home, Search, ShoppingBag, User } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { useStore } from "@/context/StoreContext";

export function FloatingPillDock({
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
      className="fixed inset-x-3 bottom-3 z-40 md:hidden"
    >
      <div className="mx-auto flex h-14 max-w-md items-center justify-around rounded-full border border-border-strong bg-surface-glass px-2 backdrop-blur-xl">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeTab;
          const cls = `relative flex h-10 items-center justify-center gap-1.5 rounded-full px-3 transition-[background-color,color,transform] duration-200 active:scale-95 cursor-pointer ${
            active
              ? "bg-primary text-on-primary"
              : "text-ink-muted hover:text-ink"
          }`;

          const inner = (
            <>
              <Icon className="size-4.5" strokeWidth={1.8} />
              {active ? (
                <span className="text-[11px] font-medium">{item.label}</span>
              ) : null}
              {item.badge > 0 ? (
                <span className="absolute inset-e-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] font-semibold text-on-accent tabular-nums">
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